import { create } from 'zustand'
import { supabase } from '../lib/supabase'

export interface Profile {
    id: string;
    notary_id?: string | null;
    full_name: string;
    role: 'notary' | 'clerk';
    phone?: string | null;
    avatar_url?: string | null;
    [key: string]: any;
}

export interface Notary {
    id: string;
    owner_id: string;
    office_name: string;
    [key: string]: any;
}

interface AuthState {
    user: any;
    profile: Profile | null;
    notary: Notary | null;
    isLoading: boolean;
    setUser: (user: any) => void;
    setProfile: (profile: Profile | null) => void;
    setNotary: (notary: Notary | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => Promise<void>;
    fetchSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    profile: null,
    notary: null,
    isLoading: true,
    setUser: (user) => set({ user }),
    setProfile: (profile) => set({ profile }),
    setNotary: (notary) => set({ notary }),
    setLoading: (isLoading) => set({ isLoading }),
    logout: async () => {
        await supabase.auth.signOut();
        set({ user: null, profile: null, notary: null });
    },
    fetchSession: async () => {
        set({ isLoading: true });
        try {
            const sessionObj = { user: { id: '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', email: 'kagabo@notare.rw' } };
            set({ user: sessionObj.user });

            const { data: rawProfile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', sessionObj.user.id)
                .single();

            const profile = rawProfile as any;

            if (profile) {
                set({ profile });
                if (profile?.notary_id) {
                    const { data: rawNotary } = await supabase
                        .from('notaries')
                        .select('*')
                        .eq('id', profile.notary_id)
                        .single();
                    if (rawNotary) {
                        set({ notary: rawNotary as any });
                    }
                }
            }
        } catch (err) {
            console.error("Auth fetch error", err);
        } finally {
            set({ isLoading: false });
        }
    }
}))
