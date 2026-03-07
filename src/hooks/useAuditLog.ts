import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/authStore'
import type { Json } from '../types/database'

export function useAuditLog() {
    const { profile } = useAuthStore();

    const log = async (action: string, entity: string, entityId: string, details?: Record<string, Json>) => {
        try {
            await supabase.from('audit_log').insert({
                notary_id: profile?.notary_id,
                user_id: profile?.id,
                action,
                entity,
                entity_id: entityId,
                details: (details ?? {}) as Json,
            });
        } catch (error) {
            console.error('Failed to write audit log', error);
        }
    };
    return { log };
}
