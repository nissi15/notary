import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import type { Database } from '../types/database';

type Case = Database['public']['Tables']['cases']['Row'];

export function useCases() {
    const { notary } = useAuthStore();
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCases = useCallback(async () => {
        if (!notary) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('cases')
            .select('*, clients!cases_client_id_fkey(full_name)')
            .eq('notary_id', notary.id)
            .order('created_at', { ascending: false });

        if (!error && data) {
            setCases(data as any);
        }
        setLoading(false);
    }, [notary]);

    useEffect(() => {
        fetchCases();
    }, [fetchCases]);

    const createCase = async (caseData: {
        client_id: string;
        second_party_id?: string;
        service_type: string;
        title: string;
        description?: string;
        property_value?: number;
        due_date?: string;
        assigned_to?: string;
        checklist?: any;
    }) => {
        if (!notary) throw new Error('No notary office');

        const { data, error } = await supabase
            .from('cases')
            .insert({
                ...caseData,
                notary_id: notary.id,
                reference: 'TEMP',  // Will be overridden by DB trigger
                service_type: caseData.service_type as any,
            })
            .select()
            .single();

        if (error) throw error;
        await fetchCases();
        return data;
    };

    const updateCase = async (id: string, updates: Partial<Case>) => {
        const { data, error } = await supabase
            .from('cases')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        await fetchCases();
        return data;
    };

    const getCase = async (id: string) => {
        const { data, error } = await supabase
            .from('cases')
            .select('*, clients!cases_client_id_fkey(*)')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    };

    return { cases, loading, fetchCases, createCase, updateCase, getCase };
}
