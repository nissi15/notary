import { useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';

export function useReports() {
    const { notary } = useAuthStore();

    const getRevenueReport = useCallback(async (dateFrom: string, dateTo: string) => {
        if (!notary) throw new Error('Notary not found');

        const { data: fees, error } = await supabase
            .from('fees')
            .select('*')
            .eq('notary_id', notary.id)
            .gte('created_at', dateFrom)
            .lte('created_at', dateTo);

        if (error) throw error;

        let totalRevenue = 0;
        let totalCollected = 0;
        let outstanding = 0;
        const byServiceTypeMap: Record<string, number> = {};
        const monthlyTrendMap: Record<string, number> = {};

        if (fees) {
            // Because we don't have service_type on fees, we need cases info. 
            // So we'll fetch cases first, or just join cases.
            // Wait, we need the cases table for service_type. Let's do a join query securely.
            const { data: joinedFees, error: joinError } = await supabase
                .from('fees')
                .select('*, cases(service_type)')
                .eq('notary_id', notary.id)
                .gte('created_at', dateFrom)
                .lte('created_at', dateTo);

            if (joinError) throw joinError;

            // Compute the aggregated data
            (joinedFees || []).forEach((fee: any) => {
                const amount = Number(fee.total_amount) || 0;
                totalRevenue += amount;
                if (fee.paid) {
                    totalCollected += amount;
                } else {
                    outstanding += amount;
                }

                // By Service
                const sType = fee.cases?.service_type || 'autre';
                byServiceTypeMap[sType] = (byServiceTypeMap[sType] || 0) + amount;

                // Monthly Trend
                const date = new Date(fee.created_at);
                const month = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
                monthlyTrendMap[month] = (monthlyTrendMap[month] || 0) + amount;
            });
        }

        const byServiceType = Object.entries(byServiceTypeMap).map(([k, v]) => ({ service_type: k, total: v }));
        const monthlyTrend = Object.entries(monthlyTrendMap).map(([k, v]) => ({ month: k, revenue: v })).sort((a, b) => a.month.localeCompare(b.month));

        return {
            monthlyTrend,
            byServiceType,
            totalRevenue,
            totalCollected,
            outstanding,
        };
    }, [notary]);

    const getCaseSummaryReport = useCallback(async (dateFrom: string, dateTo: string) => {
        if (!notary) throw new Error('Notary not found');

        // Note: Joining clients to get client_name and fees to get fee_total and paid
        const { data: cases, error } = await supabase
            .from('cases')
            .select(`
                *,
                clients(full_name),
                fees(total_amount, paid)
            `)
            .eq('notary_id', notary.id)
            .gte('created_at', dateFrom)
            .lte('created_at', dateTo);

        if (error) throw error;

        return (cases || []).map((c: any) => ({
            ...c,
            client_name: c.clients?.full_name || 'Unknown',
            fee_total: c.fees?.[0]?.total_amount || 0,
            paid: c.fees?.[0]?.paid || false,
        }));
    }, [notary]);

    const exportToCSV = useCallback((data: any[], headers: { key: string, label: string }[]) => {
        const headerRow = headers.map(h => h.label).join(',');
        const rows = data.map(item => {
            return headers.map(h => {
                const cell = item[h.key] !== undefined && item[h.key] !== null ? String(item[h.key]) : '';
                // Escape quotes and commas if needed
                return `"${cell.replace(/"/g, '""')}"`;
            }).join(',');
        });
        return [headerRow, ...rows].join('\n');
    }, []);

    const downloadCSV = useCallback((csv: string, filename: string) => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }, []);

    return {
        getRevenueReport,
        getCaseSummaryReport,
        exportToCSV,
        downloadCSV
    };
}
