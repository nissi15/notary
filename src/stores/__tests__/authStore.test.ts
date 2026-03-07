import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useAuthStore } from '../authStore'
import type { Profile, Notary } from '../authStore'

// Mock supabase
const mockSignOut = vi.fn()
const mockGetSession = vi.fn()
const mockFrom = vi.fn()

vi.mock('../../lib/supabase', () => ({
    supabase: {
        auth: {
            signOut: () => mockSignOut(),
            getSession: () => mockGetSession(),
            onAuthStateChange: vi.fn().mockReturnValue({
                data: { subscription: { unsubscribe: vi.fn() } },
            }),
        },
        from: (...args: any[]) => mockFrom(...args),
    },
}))

describe('authStore', () => {
    beforeEach(() => {
        // Reset the store to its initial state
        useAuthStore.setState({
            user: null,
            profile: null,
            notary: null,
            isLoading: true,
        })
        vi.clearAllMocks()
    })

    describe('initial state', () => {
        it('has null user, profile, and notary', () => {
            const state = useAuthStore.getState()
            expect(state.user).toBeNull()
            expect(state.profile).toBeNull()
            expect(state.notary).toBeNull()
        })

        it('starts in loading state', () => {
            const state = useAuthStore.getState()
            expect(state.isLoading).toBe(true)
        })
    })

    describe('setUser', () => {
        it('updates the user', () => {
            const mockUser = { id: 'user-123', email: 'test@test.com' }
            useAuthStore.getState().setUser(mockUser)
            expect(useAuthStore.getState().user).toEqual(mockUser)
        })

        it('can set user to null', () => {
            useAuthStore.getState().setUser({ id: 'test' })
            useAuthStore.getState().setUser(null)
            expect(useAuthStore.getState().user).toBeNull()
        })
    })

    describe('setProfile', () => {
        it('updates the profile', () => {
            const mockProfile: Profile = {
                id: 'profile-123',
                notary_id: 'notary-1',
                full_name: 'Jean Mutsinzi',
                role: 'notary',
            }
            useAuthStore.getState().setProfile(mockProfile)
            expect(useAuthStore.getState().profile).toEqual(mockProfile)
        })

        it('can set profile to null', () => {
            useAuthStore.getState().setProfile(null)
            expect(useAuthStore.getState().profile).toBeNull()
        })
    })

    describe('setNotary', () => {
        it('updates the notary', () => {
            const mockNotary: Notary = {
                id: 'notary-1',
                owner_id: 'user-123',
                office_name: 'Mutsinzi & Associates',
            }
            useAuthStore.getState().setNotary(mockNotary)
            expect(useAuthStore.getState().notary).toEqual(mockNotary)
        })
    })

    describe('setLoading', () => {
        it('updates loading state', () => {
            useAuthStore.getState().setLoading(false)
            expect(useAuthStore.getState().isLoading).toBe(false)
            useAuthStore.getState().setLoading(true)
            expect(useAuthStore.getState().isLoading).toBe(true)
        })
    })

    describe('logout', () => {
        it('calls supabase signOut', async () => {
            mockSignOut.mockResolvedValue({})
            await useAuthStore.getState().logout()
            expect(mockSignOut).toHaveBeenCalled()
        })

        it('clears user, profile, and notary', async () => {
            mockSignOut.mockResolvedValue({})

            // Set some state first
            useAuthStore.setState({
                user: { id: 'user' },
                profile: { id: 'p', full_name: 'Test', role: 'notary' as const },
                notary: { id: 'n', owner_id: 'u', office_name: 'Office' },
            })

            await useAuthStore.getState().logout()

            const state = useAuthStore.getState()
            expect(state.user).toBeNull()
            expect(state.profile).toBeNull()
            expect(state.notary).toBeNull()
        })
    })

    describe('fetchSession', () => {
        it('sets loading to true at start, false at end', async () => {
            mockGetSession.mockResolvedValue({
                data: { session: null },
            })

            await useAuthStore.getState().fetchSession()

            expect(useAuthStore.getState().isLoading).toBe(false)
        })

        it('clears state when no session exists', async () => {
            mockGetSession.mockResolvedValue({
                data: { session: null },
            })

            // Pre-populate with data
            useAuthStore.setState({
                user: { id: 'old-user' },
                profile: { id: 'p', full_name: 'Old', role: 'notary' as const },
                notary: { id: 'n', owner_id: 'u', office_name: 'Old' },
            })

            await useAuthStore.getState().fetchSession()

            const state = useAuthStore.getState()
            expect(state.user).toBeNull()
            expect(state.profile).toBeNull()
            expect(state.notary).toBeNull()
        })

        it('fetches and sets profile when session exists', async () => {
            const mockUser = { id: 'user-abc', email: 'test@test.com' }
            mockGetSession.mockResolvedValue({
                data: { session: { user: mockUser } },
            })

            // Mock profile fetch (no notary_id)
            mockFrom.mockReturnValue({
                select: vi.fn().mockReturnValue({
                    eq: vi.fn().mockReturnValue({
                        single: vi.fn().mockResolvedValue({
                            data: {
                                id: 'user-abc',
                                full_name: 'Test User',
                                role: 'notary',
                                notary_id: null,
                            },
                        }),
                    }),
                }),
            })

            await useAuthStore.getState().fetchSession()

            const state = useAuthStore.getState()
            expect(state.user).toEqual(mockUser)
            expect(state.profile?.full_name).toBe('Test User')
            expect(state.notary).toBeNull()
        })

        it('fetches notary data when profile has notary_id', async () => {
            const mockUser = { id: 'user-abc', email: 'test@test.com' }
            mockGetSession.mockResolvedValue({
                data: { session: { user: mockUser } },
            })

            mockFrom.mockImplementation((table: string) => {
                if (table === 'profiles') {
                    return {
                        select: vi.fn().mockReturnValue({
                            eq: vi.fn().mockReturnValue({
                                single: vi.fn().mockResolvedValue({
                                    data: {
                                        id: 'user-abc',
                                        full_name: 'Notary User',
                                        role: 'notary',
                                        notary_id: 'notary-xyz',
                                    },
                                }),
                            }),
                        }),
                    }
                }
                if (table === 'notaries') {
                    return {
                        select: vi.fn().mockReturnValue({
                            eq: vi.fn().mockReturnValue({
                                single: vi.fn().mockResolvedValue({
                                    data: {
                                        id: 'notary-xyz',
                                        owner_id: 'user-abc',
                                        office_name: 'Test Office',
                                    },
                                }),
                            }),
                        }),
                    }
                }
                return { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), single: vi.fn() }
            })

            await useAuthStore.getState().fetchSession()

            const state = useAuthStore.getState()
            expect(state.user).toEqual(mockUser)
            expect(state.profile?.full_name).toBe('Notary User')
            expect(state.notary?.office_name).toBe('Test Office')
        })

        it('handles errors gracefully', async () => {
            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
            mockGetSession.mockRejectedValue(new Error('Network error'))

            await useAuthStore.getState().fetchSession()

            expect(useAuthStore.getState().isLoading).toBe(false)
            expect(consoleSpy).toHaveBeenCalled()
            consoleSpy.mockRestore()
        })
    })
})
