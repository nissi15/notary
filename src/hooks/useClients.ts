import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';
import type { Database } from '../types/database';

type Client = Database['public']['Tables']['clients']['Row'];
type ClientInsert = Database['public']['Tables']['clients']['Insert'];

export function useClients() {
    const { notary } = useAuthStore();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchClients = useCallback(async () => {
        if (!notary) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .eq('notary_id', notary.id)
            .order('created_at', { ascending: false });

        if (!error && data) {
            setClients(data);
        }
        setLoading(false);
    }, [notary]);

    useEffect(() => {
        fetchClients();
    }, [fetchClients]);

    const createClient = async (clientData: Omit<ClientInsert, 'notary_id'>) => {
        if (!notary) throw new Error('No notary office');

        const { data, error } = await supabase
            .from('clients')
            .insert({ ...clientData, notary_id: notary.id })
            .select()
            .single();

        if (error) throw error;
        await fetchClients();
        return data;
    };

    const updateClient = async (id: string, updates: Partial<Client>) => {
        const { data, error } = await supabase
            .from('clients')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        await fetchClients();
        return data;
    };

    const getClient = async (id: string) => {
        const { data, error } = await supabase
            .from('clients')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    };

    const checkDuplicate = async (nationalId: string): Promise<boolean> => {
        if (!notary || !nationalId) return false;
        const { data } = await supabase
            .from('clients')
            .select('id')
            .eq('notary_id', notary.id)
            .eq('national_id', nationalId);

        return (data?.length ?? 0) > 0;
    };

    return { clients, loading, fetchClients, createClient, updateClient, getClient, checkDuplicate };
}
