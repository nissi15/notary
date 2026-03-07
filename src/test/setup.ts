import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Cleanup after each test
afterEach(() => {
    cleanup()
})

// Mock import.meta.env for supabase
vi.stubEnv('VITE_SUPABASE_URL', 'https://test-project.supabase.co')
vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-anon-key-1234567890')

// Mock framer-motion to avoid animation issues in tests
vi.mock('framer-motion', () => {
    const React = require('react')
    const createMotionProxy = () => new Proxy({}, {
        get: (_target: any, prop: string) => {
            return React.forwardRef((props: any, ref: any) => {
                const {
                    initial, animate, exit, transition, variants,
                    whileHover, whileTap, whileInView, whileFocus, whileDrag,
                    drag, dragConstraints, dragElastic, layout, layoutId,
                    onAnimationStart, onAnimationComplete,
                    ...filteredProps
                } = props
                return React.createElement(String(prop), { ...filteredProps, ref })
            })
        }
    })
    return {
        motion: createMotionProxy(),
        AnimatePresence: ({ children }: { children: any }) => children,
        useAnimation: () => ({ start: vi.fn(), stop: vi.fn() }),
        useInView: () => true,
        useMotionValue: (initial: number) => ({ get: () => initial, set: vi.fn() }),
        useTransform: () => ({ get: () => 0, set: vi.fn() }),
    }
})

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
})

// Mock IntersectionObserver
class MockIntersectionObserver {
    observe = vi.fn()
    disconnect = vi.fn()
    unobserve = vi.fn()
}
Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: MockIntersectionObserver,
})

// Mock ResizeObserver
class MockResizeObserver {
    observe = vi.fn()
    disconnect = vi.fn()
    unobserve = vi.fn()
}
Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: MockResizeObserver,
})
