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
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) {
                set({ user: null, profile: null, notary: null });
                return;
            }

            set({ user: session.user });

            const { data: rawProfile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            const profile = rawProfile as Profile | null;

            if (profile) {
                set({ profile });
                if (profile.notary_id) {
                    const { data: rawNotary } = await supabase
                        .from('notaries')
                        .select('*')
                        .eq('id', profile.notary_id)
                        .single();
                    if (rawNotary) {
                        set({ notary: rawNotary as Notary });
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
