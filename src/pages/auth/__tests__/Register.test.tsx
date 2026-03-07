import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Register } from '../Register'

// Mock supabase
const mockSignUp = vi.fn()
vi.mock('../../../lib/supabase', () => ({
    supabase: {
        auth: {
            signUp: (...args: any[]) => mockSignUp(...args),
            getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
            onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
        },
        from: vi.fn().mockReturnValue({
            insert: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    single: vi.fn().mockResolvedValue({ data: { id: 'notary-1' } }),
                }),
            }),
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

const renderRegister = () => {
    return render(
        <MemoryRouter>
            <Register />
        </MemoryRouter>
    )
}

/**
 * Helper: fill all required fields one at a time, wrapping each in act()
 * to flush React 19's batched state updates and avoid stale DOM references.
 */
const fillAllRequiredFields = async () => {
    // Fill in order: Full Name, Office Name, License Number, Phone, Email, Password
    const inputValues = ['Jean Mutsinzi', 'Mutsinzi Associates', 'NOT-2025-001', '+250788000000', 'jean@notary.rw', 'SecurePass123!']

    for (let i = 0; i < inputValues.length; i++) {
        await act(async () => {
            const inputs = document.querySelectorAll('input')
            fireEvent.change(inputs[i], { target: { value: inputValues[i] } })
        })
    }
}

describe('Register Component', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders the registration form', () => {
        renderRegister()

        expect(screen.getByText('NOTARE')).toBeInTheDocument()
        expect(screen.getByText('Create your digital notary office')).toBeInTheDocument()
    })

    it('renders all required field labels', () => {
        renderRegister()

        expect(screen.getByText(/Full Name/)).toBeInTheDocument()
        expect(screen.getByText(/Office Name/)).toBeInTheDocument()
        expect(screen.getByText(/License Number/)).toBeInTheDocument()
        expect(screen.getByText(/Email Address/)).toBeInTheDocument()
        expect(screen.getByText(/^Password/)).toBeInTheDocument()
    })

    it('renders the phone and notary type fields', () => {
        renderRegister()

        expect(screen.getByText(/Phone/)).toBeInTheDocument()
        expect(screen.getByText(/Notary Type/)).toBeInTheDocument()
    })

    it('has notary type select with public and private options', () => {
        renderRegister()

        const select = screen.getByRole('combobox')
        expect(select).toBeInTheDocument()

        const options = select.querySelectorAll('option')
        expect(options).toHaveLength(2)
        expect(options[0]).toHaveTextContent('Public')
        expect(options[1]).toHaveTextContent('Private')
    })

    it('renders section headers', () => {
        renderRegister()

        expect(screen.getByText(/Notary Information/i)).toBeInTheDocument()
        expect(screen.getByText(/Account Credentials/i)).toBeInTheDocument()
    })

    it('renders the submit button', () => {
        renderRegister()
        expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
    })

    it('renders link to login page', () => {
        renderRegister()

        const loginLink = screen.getByText(/already have an account/i)
        expect(loginLink).toBeInTheDocument()
        expect(loginLink.closest('a')).toHaveAttribute('href', '/login')
    })

    it('allows filling out the form fields', async () => {
        renderRegister()

        await act(async () => {
            fireEvent.change(screen.getByPlaceholderText('you@office.com'), { target: { value: 'jean@notary.rw' } })
        })
        await act(async () => {
            fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'SecurePass123!' } })
        })

        expect(screen.getByPlaceholderText('you@office.com')).toHaveValue('jean@notary.rw')
        expect(screen.getByPlaceholderText('••••••••')).toHaveValue('SecurePass123!')
    })

    it('shows error message on failed auth signup', async () => {
        mockSignUp.mockResolvedValue({
            data: { user: null },
            error: { message: 'User already registered' },
        })

        renderRegister()
        await fillAllRequiredFields()

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /create account/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(screen.getByText('User already registered')).toBeInTheDocument()
        })
    })

    it('shows loading state during submission', async () => {
        mockSignUp.mockImplementation(() => new Promise(() => {})) // never resolves

        renderRegister()
        await fillAllRequiredFields()

        await act(async () => {
            fireEvent.submit(screen.getByRole('button', { name: /create account/i }).closest('form')!)
        })

        await waitFor(() => {
            expect(screen.getByText(/creating account/i)).toBeInTheDocument()
        })
    })

    it('defaults notary type to public', () => {
        renderRegister()
        const select = screen.getByRole('combobox') as HTMLSelectElement
        expect(select.value).toBe('public')
    })

    it('has email input of type email', () => {
        renderRegister()
        expect(screen.getByPlaceholderText('you@office.com')).toHaveAttribute('type', 'email')
    })

    it('has password input of type password', () => {
        renderRegister()
        expect(screen.getByPlaceholderText('••••••••')).toHaveAttribute('type', 'password')
    })
})
