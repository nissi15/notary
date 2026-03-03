import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/authStore';

export function useDocuments(caseId?: string) {
    const { notary } = useAuthStore();
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchDocuments = useCallback(async () => {
        if (!notary || !caseId) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('documents')
            .select('*')
            .eq('case_id', caseId)
            .order('created_at', { ascending: false });

        if (!error && data) setDocuments(data);
        setLoading(false);
    }, [notary, caseId]);

    useEffect(() => {
        fetchDocuments();
    }, [fetchDocuments]);

    const uploadDocument = async (caseId: string, file: File) => {
        if (!notary) throw new Error('No notary');
        const filePath = `${notary.id}/${caseId}/${Date.now()}_${file.name}`;

        const { error: uploadError } = await supabase.storage
            .from('documents')
            .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data, error } = await supabase
            .from('documents')
            .insert({
                case_id: caseId,
                notary_id: notary.id,
                name: file.name,
                doc_type: 'upload',
                file_path: filePath,
                file_size: file.size,
                mime_type: file.type,
            })
            .select()
            .single();

        if (error) throw error;
        await fetchDocuments();
        return data;
    };

    return { documents, loading, fetchDocuments, uploadDocument };
}
