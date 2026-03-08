import { useState, useEffect } from 'react';
import { formatRWF } from '../../lib/formatters';
import { SERVICE_LABELS, STATUS_LABELS } from '../../components/cases/CaseStatusBadge';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { Download, TrendingUp, AlertCircle, Briefcase, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';

const COLORS = ['#1D4ED8', '#0D9488', '#D97706', '#15803D', '#6366F1', '#EC4899', '#8B5CF6', '#14B8A6'];

interface MonthlyTrendItem { month: string; revenue: number }
interface ServiceRevenueItem { service_type: string; total: number }
interface RevenueReport {
    totalRevenue: number;
    totalCollected: number;
    outstanding: number;
    monthlyTrend: MonthlyTrendItem[];
    byServiceType: ServiceRevenueItem[];
}
interface CaseSummaryItem {
    reference: string;
    client_name: string;
    service_type: string;
    status: string;
    fee_total: number;
    paid: boolean;
}

export function ReportsPage() {
    const { notary } = useAuthStore();

    const [dateRange, setDateRange] = useState('year');
    const [loading, setLoading] = useState(true);

    // Data states
    const [caseData, setCaseData] = useState<CaseSummaryItem[]>([]);

    // Calculated stats
    const [stats, setStats] = useState({
        totalRevenue: 0,
        collected: 0,
        outstanding: 0,
        totalCases: 0,
        activeCases: 0,
        completedCases: 0
    });

    // Chart formatted data
    const [monthlyData, setMonthlyData] = useState<any[]>([]);
    const [serviceData, setServiceData] = useState<any[]>([]);
    const [statusData, setStatusData] = useState<any[]>([]);

    useEffect(() => {
        fetchReports();
    }, [dateRange]);

    const fetchReports = async () => {
        if (!notary) return;
        setLoading(true);

        const end = new Date();
        let start = new Date();

        if (dateRange === 'month') start.setMonth(start.getMonth() - 1);
        else if (dateRange === 'quarter') start.setMonth(start.getMonth() - 3);
        else if (dateRange === 'year') start.setFullYear(start.getFullYear() - 1);
        else start = new Date('2000-01-01');

        const dateFrom = start.toISOString();
        const dateTo = end.toISOString();

        try {
            // Fetch fees with case data
            const { data: fees } = await supabase
                .from('fees')
                .select('*, cases!inner(reference, client_id, service_type, status, created_at, clients!cases_client_id_fkey(full_name))')
                .eq('notary_id', notary.id)
                .gte('created_at', dateFrom)
                .lte('created_at', dateTo);

            const allFees = (fees ?? []) as any[];

            // Build revenue report
            const totalRevenue = allFees.reduce((sum: number, f: any) => sum + (f.total_amount ?? 0), 0);
            const totalCollected = allFees.filter((f: any) => f.paid).reduce((sum: number, f: any) => sum + (f.total_amount ?? 0), 0);
            const outstanding = totalRevenue - totalCollected;

            // Monthly trend
            const monthMap: Record<string, number> = {};
            allFees.forEach((f: any) => {
                const d = new Date(f.created_at);
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                monthMap[key] = (monthMap[key] ?? 0) + (f.total_amount ?? 0);
            });
            const monthlyTrend = Object.entries(monthMap)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([month, revenue]) => ({ month, revenue }));

            // Revenue by service
            const serviceMap: Record<string, number> = {};
            allFees.forEach((f: any) => {
                const st = f.cases?.service_type ?? 'autre';
                serviceMap[st] = (serviceMap[st] ?? 0) + (f.total_amount ?? 0);
            });
            const byServiceType = Object.entries(serviceMap).map(([service_type, total]) => ({ service_type, total }));

            const rev: RevenueReport = { totalRevenue, totalCollected, outstanding, monthlyTrend, byServiceType };

            // Build case summary
            const cases: CaseSummaryItem[] = allFees.map((f: any) => ({
                reference: f.cases?.reference ?? '',
                client_name: f.cases?.clients?.full_name ?? '',
                service_type: f.cases?.service_type ?? '',
                status: f.cases?.status ?? '',
                fee_total: f.total_amount ?? 0,
                paid: f.paid ?? false,
            }));

            setCaseData(cases);

            // 1. Monthly Revenue Trend
            const formattedMonthly = rev.monthlyTrend.map((m: MonthlyTrendItem) => {
                const [year, month] = m.month.split('-');
                const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleString('fr', { month: 'short' });
                return { name: `${monthName} ${year}`, revenue: m.revenue };
            });
            setMonthlyData(formattedMonthly);

            // 2. Revenue by Service
            const formattedService = rev.byServiceType.map((s: ServiceRevenueItem) => ({
                name: SERVICE_LABELS[s.service_type] || s.service_type,
                value: s.total
            })).sort((a: { value: number }, b: { value: number }) => b.value - a.value);
            setServiceData(formattedService);

            // 3. Cases by Status
            const statusCounts: Record<string, number> = {};
            let active = 0, completed = 0;

            cases.forEach((c: CaseSummaryItem) => {
                const label = STATUS_LABELS[c.status as keyof typeof STATUS_LABELS] || c.status;
                statusCounts[label] = (statusCounts[label] || 0) + 1;

                if (c.status === 'signed' || c.status === 'archived') completed++;
                else active++;
            });

            const formattedStatus = Object.entries(statusCounts).map(([name, count]) => ({
                name,
                count
            }));
            setStatusData(formattedStatus);

            setStats({
                totalRevenue: rev.totalRevenue,
                collected: rev.totalCollected,
                outstanding: rev.outstanding,
                totalCases: cases.length,
                activeCases: active,
                completedCases: completed
            });

        } catch (error) {
            console.error("Failed to fetch reports:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (!caseData.length) return;
        const headers = ['Réf.', 'Client', 'Acte', 'Statut', 'Frais (RWF)', 'Payé'];

        const csvRows = caseData.map(c => [
            c.reference,
            `"${(c.client_name ?? '').replace(/"/g, '""')}"`,
            SERVICE_LABELS[c.service_type as keyof typeof SERVICE_LABELS] || c.service_type,
            STATUS_LABELS[c.status as keyof typeof STATUS_LABELS] || c.status,
            String(c.fee_total),
            c.paid ? 'Oui' : 'Non'
        ]);

        const csvContent = [headers.join(','), ...csvRows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `notare_rapport_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 border rounded shadow-lg text-sm">
                    <p className="font-semibold text-gray-800">{label}</p>
                    {payload.map((entry: any, index: number) => (
                        <p key={index} style={{ color: entry.color }}>
                            {entry.name}: {entry.name === 'count' ? entry.value : formatRWF(entry.value)}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h1 className="text-2xl font-bold text-[var(--navy)] mb-1">Office Analytics</h1>
                    <p className="text-sm text-gray-500">Intelligent insights for your notary practice</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                >
                    <div className="flex bg-white rounded-lg border shadow-sm p-1">
                        {[
                            { id: 'month', label: '30 Days' },
                            { id: 'quarter', label: 'Quarter' },
                            { id: 'year', label: 'Year' },
                            { id: 'all', label: 'All Time' }
                        ].map(period => (
                            <button
                                key={period.id}
                                onClick={() => setDateRange(period.id)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${dateRange === period.id
                                        ? 'bg-[var(--blue)] text-white shadow'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {period.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 bg-white border shadow-sm hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                </motion.div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--blue)]"></div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Key Metrics KPIs */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatCard
                            title="Total Revenue"
                            value={formatRWF(stats.totalRevenue)}
                            icon={<TrendingUp size={20} className="text-blue-600" />}
                            color="blue"
                        />
                        <StatCard
                            title="Collected / Paid"
                            value={formatRWF(stats.collected)}
                            icon={<CheckCircle iconColor="green" />}
                            color="green"
                        />
                        <StatCard
                            title="Outstanding"
                            value={formatRWF(stats.outstanding)}
                            icon={<AlertCircle size={20} className="text-amber-600" />}
                            color="amber"
                            subtext={`${stats.outstanding > 0 ? ((stats.outstanding / stats.totalRevenue) * 100).toFixed(1) : 0}% of total`}
                        />
                        <StatCard
                            title="Case Volume"
                            value={stats.totalCases.toString()}
                            icon={<Briefcase size={20} className="text-purple-600" />}
                            color="purple"
                            subtext={`${stats.activeCases} active, ${stats.completedCases} closed`}
                        />
                    </div>

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Monthly Revenue Trend */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-white p-6 rounded-xl border shadow-sm lg:col-span-2"
                        >
                            <h3 className="text-sm font-bold text-gray-800 mb-6 uppercase tracking-wider">Revenue Trend</h3>
                            <div className="h-72">
                                {monthlyData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} tickFormatter={(val) => `${val / 1000}k`} />
                                            <Tooltip content={<CustomTooltip />} />
                                            <Bar dataKey="revenue" fill="var(--blue)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <EmptyChart message="No revenue data for this period" />
                                )}
                            </div>
                        </motion.div>

                        {/* Revenue by Service Composition */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            className="bg-white p-6 rounded-xl border shadow-sm"
                        >
                            <h3 className="text-sm font-bold text-gray-800 mb-6 uppercase tracking-wider">Revenue by Act</h3>
                            <div className="h-72">
                                {serviceData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={serviceData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={2}
                                                dataKey="value"
                                            >
                                                {serviceData.map((_entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<CustomTooltip />} />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <EmptyChart message="No service data" />
                                )}
                            </div>
                        </motion.div>
                    </div>

                    {/* Charts Row 2 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Operational Flow / Status */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                            className="bg-white p-6 rounded-xl border shadow-sm"
                        >
                            <h3 className="text-sm font-bold text-gray-800 mb-6 uppercase tracking-wider">Pipeline (Cases by Status)</h3>
                            <div className="h-64">
                                {statusData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart layout="vertical" data={statusData} margin={{ top: 0, right: 20, left: 40, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                                            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                                            <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151', fontWeight: 500 }} dx={-10} />
                                            <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                            <Bar dataKey="count" fill="var(--teal)" radius={[0, 4, 4, 0]} barSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <EmptyChart message="No active pipeline" />
                                )}
                            </div>
                        </motion.div>

                        {/* Quick Insights List */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                            className="bg-white p-6 rounded-xl border shadow-sm flex flex-col"
                        >
                            <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">Operational Insights</h3>

                            <div className="flex-1 space-y-4">
                                <InsightRow
                                    label="Most Profitable Act"
                                    value={serviceData.length > 0 ? serviceData[0].name : 'N/A'}
                                    sub={serviceData.length > 0 ? formatRWF(serviceData[0].value) : ''}
                                />
                                <InsightRow
                                    label="Average Fee / Case"
                                    value={stats.totalCases > 0 ? formatRWF(stats.totalRevenue / stats.totalCases) : '0 RWF'}
                                />
                                <InsightRow
                                    label="Collection Rate"
                                    value={stats.totalRevenue > 0 ? `${((stats.collected / stats.totalRevenue) * 100).toFixed(1)}%` : '0%'}
                                    trend={stats.totalRevenue > 0 && (stats.collected / stats.totalRevenue) < 0.8 ? 'warning' : 'good'}
                                />
                            </div>

                            <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center bg-gray-50 -mx-6 -mb-6 p-4 rounded-b-xl">
                                <div className="text-sm text-gray-500 flex items-center gap-2">
                                    <FileText size={16} /> Print Full Report
                                </div>
                                <button className="text-[var(--blue)] text-sm font-semibold hover:underline">
                                    Generate PDF
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Subcomponents
function StatCard({ title, value, icon, color, subtext }: { title: string, value: string, icon: React.ReactNode, color: string, subtext?: string }) {
    const bgColors = {
        blue: 'bg-blue-50',
        green: 'bg-green-50',
        amber: 'bg-amber-50',
        purple: 'bg-purple-50'
    };

    return (
        <motion.div whileHover={{ y: -2 }} className="bg-white p-5 rounded-xl border shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</span>
                <div className={`p-2 rounded-lg ${bgColors[color as keyof typeof bgColors]}`}>
                    {icon}
                </div>
            </div>
            <div>
                <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
                {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
            </div>
        </motion.div>
    );
}

function CheckCircle({ iconColor }: { iconColor: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`text-${iconColor}-600`}>
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
    )
}

function EmptyChart({ message }: { message: string }) {
    return (
        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-100 rounded-xl">
            {message}
        </div>
    );
}

function InsightRow({ label, value, sub, trend }: { label: string, value: string, sub?: string, trend?: 'good' | 'warning' }) {
    return (
        <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
            <span className="text-sm text-gray-600 font-medium">{label}</span>
            <div className="text-right">
                <span className={`text-sm font-bold ${trend === 'warning' ? 'text-amber-600' : 'text-gray-900'}`}>{value}</span>
                {sub && <p className="text-xs text-gray-400">{sub}</p>}
            </div>
        </div>
    );
}
