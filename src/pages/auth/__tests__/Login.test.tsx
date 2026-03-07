import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Login } from '../Login'

// Mock supabase
const mockSignInWithPassword = vi.fn()
vi.mock('../../../lib/supabase', () => ({
    supabase: {
        auth: {
            signInWithPassword: (...args: any[]) => mockSignInWithPassword(...args),
            getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
            onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
        },
        from: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: null }),
        }),
    },
}))

// Mock navigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    }
})

// Mock fetchSession on authStore so navigate fires after login
vi.mock('../../../stores/authStore', () => ({
    useAuthStore: () => ({
        fetchSession: vi.fn().mockResolvedValue(undefined),
    }),
}))

const renderLogin = () => {
    return render(
        <MemoryRouter>
            <Login />
        </MemoryRouter>
    )
}

/**
 * Helper: fill login form fields one at a time.
 * Each state update must be wrapped in act() to flush React 19's batched updates,
 * then re-query the elements to avoid stale references.
 */
const fillLoginForm = async (email: string, password: string) => {
    await act(async () => {
        fireEvent.change(screen.getByPlaceholderText('you@office.com'), { target: { value: email } })
    })
    await act(async () => {
        fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: password } })
    })
}

describe('Login Component', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders the login form', () => {
        renderLogin()

        expect(screen.getByText('NOTARE')).toBeInTheDocument()
        expect(screen.getByText('Sign in to your notary office')).toBeInTheDocument()
        expect(screen.getByText('Email')).toBeInTheDocument()
        expect(screen.getByText('Password')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
    })

    it('renders email and password inputs', () => {
        renderLogin()

        expect(screen.getByPlaceholderText('you@office.com')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    })

    it('renders link to register page', () => {
        renderLogin()

        const registerLink = screen.getByText(/create a notary account/i)
        expect(registerLink).toBeInTheDocument()
        expect(registerLink.closest('a')).toHaveAttribute('href', '/register')
    })

    it('allows typing in email and password fields', async () => {
        renderLogin()

        await fillLoginForm('test@office.com', 'Password123')

        expect(screen.getByPlaceholderText('you@office.com')).toHaveValue('test@office.com')
        expect(screen.getByPlaceholderText('••••••••')).toHaveValue('Password123')
    })

    it('shows error message on failed login', async () => {
        mockSignInWithPassword.mockResolvedValue({
            error: { message: 'Invalid login credentials' },
        })

        renderLogin()
        await fillLoginForm('wrong@email.com', 'WrongPass123')

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(screen.getByText('Invalid login credentials')).toBeInTheDocument()
        })
    })

    it('calls supabase signInWithPassword on submit', async () => {
        mockSignInWithPassword.mockResolvedValue({ error: null, data: {} })

        renderLogin()
        await fillLoginForm('user@notary.com', 'SecurePass123')

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(mockSignInWithPassword).toHaveBeenCalledTimes(1)
        })

        const callArgs = mockSignInWithPassword.mock.calls[0][0]
        expect(callArgs).toHaveProperty('email')
        expect(callArgs).toHaveProperty('password')
    })

    it('shows loading state while submitting', async () => {
        mockSignInWithPassword.mockImplementation(() => new Promise(() => {}))

        renderLogin()
        await fillLoginForm('user@notary.com', 'SecurePass123')

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(screen.getByText(/signing in/i)).toBeInTheDocument()
        })
    })

    it('navigates to /dashboard on successful login', async () => {
        mockSignInWithPassword.mockResolvedValue({ error: null, data: {} })

        renderLogin()
        await fillLoginForm('user@notary.com', 'SecurePass123')

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/dashboard')
        })
    })

    it('shows client-side validation error for empty password', async () => {
        renderLogin()

        await act(async () => {
            fireEvent.change(screen.getByPlaceholderText('you@office.com'), { target: { value: 'user@notary.com' } })
        })

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(screen.getByText('Password is required.')).toBeInTheDocument()
        })
        expect(mockSignInWithPassword).not.toHaveBeenCalled()
    })

    it('has email input with correct type', () => {
        renderLogin()
        expect(screen.getByPlaceholderText('you@office.com')).toHaveAttribute('type', 'email')
    })

    it('has password input with correct type', () => {
        renderLogin()
        expect(screen.getByPlaceholderText('••••••••')).toHaveAttribute('type', 'password')
    })

    it('has required attribute on both fields', () => {
        renderLogin()
        expect(screen.getByPlaceholderText('you@office.com')).toBeRequired()
        expect(screen.getByPlaceholderText('••••••••')).toBeRequired()
    })

    it('has proper placeholder text', () => {
        renderLogin()
        expect(screen.getByPlaceholderText('you@office.com')).toBeInTheDocument()
        expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument()
    })
})
