import { describe, it, expect } from 'vitest'
import { formatRWF, formatDate, formatRef, validateRwandanId } from '../formatters'

describe('formatRWF', () => {
    it('formats zero correctly', () => {
        const result = formatRWF(0)
        expect(result).toContain('0')
        // Currency symbol may be RWF or RF depending on ICU data
        expect(result).toMatch(/R(W)?F/)
    })

    it('formats a small amount', () => {
        const result = formatRWF(5000)
        expect(result).toMatch(/R(W)?F/)
        // Number formatting varies by locale: 5,000 / 5.000 / 5 000
        expect(result).toMatch(/5[,.\u202f\s]?000/)
    })

    it('formats a large amount', () => {
        const result = formatRWF(1_500_000)
        expect(result).toMatch(/R(W)?F/)
        expect(result).toMatch(/1[,.\u202f\s]?500[,.\u202f\s]?000/)
    })

    it('does not include decimal places', () => {
        const result = formatRWF(10_000.99)
        expect(result).toMatch(/R(W)?F/)
        // Should not contain a decimal separator followed by digits
        // The formatted number should be rounded
        expect(result).not.toMatch(/[.,]\d{1,2}$/)
    })

    it('handles negative amounts', () => {
        const result = formatRWF(-15000)
        expect(result).toMatch(/R(W)?F/)
        expect(result).toMatch(/-/)
    })

    it('returns a string', () => {
        expect(typeof formatRWF(50000)).toBe('string')
    })

    it('formats different amounts in ascending order correctly', () => {
        // The numeric value embedded in the string should increase
        const small = formatRWF(1000)
        const large = formatRWF(1_000_000)
        expect(small.length).toBeLessThan(large.length)
    })
})

describe('formatDate', () => {
    it('formats a date string', () => {
        const result = formatDate('2025-03-15')
        expect(result).toContain('2025')
        expect(result).toContain('15')
    })

    it('formats a Date object', () => {
        const date = new Date(2025, 2, 15) // March 15, 2025
        const result = formatDate(date)
        expect(result).toContain('2025')
        expect(result).toContain('15')
    })

    it('accepts a locale parameter', () => {
        const result = formatDate('2025-06-20', 'en-US')
        expect(result).toContain('June')
        expect(result).toContain('2025')
    })

    it('defaults to fr-RW locale', () => {
        const result = formatDate('2025-01-15')
        expect(result).toContain('2025')
    })

    it('uses long month format', () => {
        const result = formatDate('2025-06-20', 'en-US')
        // Should use full month name, not abbreviated
        expect(result).toContain('June')
    })
})

describe('formatRef', () => {
    it('returns the reference string as-is', () => {
        expect(formatRef('NOT-2025-001')).toBe('NOT-2025-001')
    })

    it('handles empty string', () => {
        expect(formatRef('')).toBe('')
    })

    it('handles various reference formats', () => {
        expect(formatRef('REF/2025/001')).toBe('REF/2025/001')
        expect(formatRef('ABC123')).toBe('ABC123')
    })
})

describe('validateRwandanId', () => {
    it('accepts a valid 16-digit ID', () => {
        expect(validateRwandanId('1199880012345678')).toBe(true)
    })

    it('accepts a 16-digit ID with internal spaces', () => {
        expect(validateRwandanId('1199 8800 1234 5678')).toBe(true)
    })

    it('rejects an ID shorter than 16 digits', () => {
        expect(validateRwandanId('119988001234567')).toBe(false)
    })

    it('rejects an ID longer than 16 digits', () => {
        expect(validateRwandanId('11998800123456789')).toBe(false)
    })

    it('rejects an ID with letters', () => {
        expect(validateRwandanId('1199880012345abc')).toBe(false)
    })

    it('rejects an empty string', () => {
        expect(validateRwandanId('')).toBe(false)
    })

    it('the validation strips spaces before checking length', () => {
        // "1199 8800 1234 5678" has 16 digits + 3 spaces
        // After stripping spaces, it becomes "1199880012345678" — 16 digits → valid
        expect(validateRwandanId('1199 8800 1234 5678')).toBe(true)

        // "1199 8800 1234 567" has 15 digits → invalid
        expect(validateRwandanId('1199 8800 1234 567')).toBe(false)
    })
})
