import { describe, it, expect } from 'vitest'
import { FEE_SCHEDULE, calculateFee } from '../feeSchedule'

describe('FEE_SCHEDULE', () => {
    it('has entries for all standard service types', () => {
        const expectedTypes = [
            'affidavit', 'certification_copie', 'procuration', 'testament',
            'acte_mariage', 'reconnaissance_dette', 'contrat_bail',
            'acte_de_vente', 'statuts_societe', 'autre'
        ]
        expectedTypes.forEach(type => {
            expect(FEE_SCHEDULE[type]).toBeDefined()
            expect(typeof FEE_SCHEDULE[type]).toBe('function')
        })
    })

    describe('flat-rate services', () => {
        it('returns 10,000 RWF for affidavit', () => {
            expect(FEE_SCHEDULE.affidavit()).toBe(10_000)
        })

        it('returns 5,000 RWF for certification_copie', () => {
            expect(FEE_SCHEDULE.certification_copie()).toBe(5_000)
        })

        it('returns 15,000 RWF for procuration', () => {
            expect(FEE_SCHEDULE.procuration()).toBe(15_000)
        })

        it('returns 20,000 RWF for testament', () => {
            expect(FEE_SCHEDULE.testament()).toBe(20_000)
        })

        it('returns 15,000 RWF for acte_mariage', () => {
            expect(FEE_SCHEDULE.acte_mariage()).toBe(15_000)
        })

        it('returns 50,000 RWF for statuts_societe', () => {
            expect(FEE_SCHEDULE.statuts_societe()).toBe(50_000)
        })

        it('returns 10,000 RWF for autre (default)', () => {
            expect(FEE_SCHEDULE.autre()).toBe(10_000)
        })
    })

    describe('value-based services', () => {
        describe('reconnaissance_dette', () => {
            it('returns minimum 15,000 RWF for small debts', () => {
                expect(FEE_SCHEDULE.reconnaissance_dette(100_000)).toBe(15_000)
            })

            it('uses 0.5% when result exceeds minimum', () => {
                // 0.5% of 10,000,000 = 50,000 > 15,000
                expect(FEE_SCHEDULE.reconnaissance_dette(10_000_000)).toBe(50_000)
            })

            it('handles zero value', () => {
                expect(FEE_SCHEDULE.reconnaissance_dette(0)).toBe(15_000)
            })

            it('handles undefined value (defaults to 0)', () => {
                expect(FEE_SCHEDULE.reconnaissance_dette()).toBe(15_000)
            })
        })

        describe('contrat_bail', () => {
            it('returns minimum 20,000 RWF for small lease values', () => {
                expect(FEE_SCHEDULE.contrat_bail(100_000)).toBe(20_000)
            })

            it('uses 0.5% when result exceeds minimum', () => {
                // 0.5% of 10,000,000 = 50,000 > 20,000
                expect(FEE_SCHEDULE.contrat_bail(10_000_000)).toBe(50_000)
            })

            it('handles undefined value (defaults to 0)', () => {
                expect(FEE_SCHEDULE.contrat_bail()).toBe(20_000)
            })
        })

        describe('acte_de_vente (tiered property sale fees)', () => {
            it('charges 50,000 RWF for properties up to 1,000,000', () => {
                expect(FEE_SCHEDULE.acte_de_vente(500_000)).toBe(50_000)
                expect(FEE_SCHEDULE.acte_de_vente(1_000_000)).toBe(50_000)
            })

            it('charges 75,000 RWF for properties 1,000,001 - 5,000,000', () => {
                expect(FEE_SCHEDULE.acte_de_vente(1_000_001)).toBe(75_000)
                expect(FEE_SCHEDULE.acte_de_vente(5_000_000)).toBe(75_000)
            })

            it('charges 100,000 RWF for properties 5,000,001 - 20,000,000', () => {
                expect(FEE_SCHEDULE.acte_de_vente(5_000_001)).toBe(100_000)
                expect(FEE_SCHEDULE.acte_de_vente(20_000_000)).toBe(100_000)
            })

            it('charges 150,000 RWF for properties 20,000,001 - 100,000,000', () => {
                expect(FEE_SCHEDULE.acte_de_vente(20_000_001)).toBe(150_000)
                expect(FEE_SCHEDULE.acte_de_vente(100_000_000)).toBe(150_000)
            })

            it('charges 200,000 RWF for properties over 100,000,000', () => {
                expect(FEE_SCHEDULE.acte_de_vente(100_000_001)).toBe(200_000)
                expect(FEE_SCHEDULE.acte_de_vente(500_000_000)).toBe(200_000)
            })

            it('handles zero value (tier 1)', () => {
                expect(FEE_SCHEDULE.acte_de_vente(0)).toBe(50_000)
            })
        })
    })
})

describe('calculateFee', () => {
    it('returns base, premium, and total for a public notary', () => {
        const result = calculateFee('affidavit', false)
        expect(result).toEqual({
            base: 10_000,
            premium: 0,
            total: 10_000,
        })
    })

    it('applies 30% premium for private notaries', () => {
        const result = calculateFee('affidavit', true)
        expect(result).toEqual({
            base: 10_000,
            premium: 3_000,
            total: 13_000,
        })
    })

    it('calculates acte_de_vente with property value for public notary', () => {
        const result = calculateFee('acte_de_vente', false, 50_000_000)
        expect(result.base).toBe(150_000)
        expect(result.premium).toBe(0)
        expect(result.total).toBe(150_000)
    })

    it('calculates acte_de_vente with property value for private notary', () => {
        const result = calculateFee('acte_de_vente', true, 50_000_000)
        expect(result.base).toBe(150_000)
        expect(result.premium).toBe(45_000) // 30% of 150,000
        expect(result.total).toBe(195_000)
    })

    it('private fee is exactly 1.3x the public fee', () => {
        const publicFee = calculateFee('acte_de_vente', false, 50_000_000)
        const privateFee = calculateFee('acte_de_vente', true, 50_000_000)
        expect(privateFee.total).toBe(publicFee.total * 1.3)
    })

    it('handles unknown service type by defaulting to 10,000', () => {
        const result = calculateFee('unknown_type', false)
        expect(result.base).toBe(10_000)
        expect(result.total).toBe(10_000)
    })

    it('handles unknown service type with private premium', () => {
        const result = calculateFee('unknown_type', true)
        expect(result.base).toBe(10_000)
        expect(result.premium).toBe(3_000)
        expect(result.total).toBe(13_000)
    })

    it('passes property value to value-based services', () => {
        const result = calculateFee('contrat_bail', false, 10_000_000)
        expect(result.base).toBe(50_000)  // 0.5% of 10M = 50,000 > min 20,000
        expect(result.total).toBe(50_000)
    })

    it('correctly calculates premium for value-based services', () => {
        const result = calculateFee('contrat_bail', true, 10_000_000)
        expect(result.base).toBe(50_000)
        expect(result.premium).toBe(15_000) // 30% of 50,000
        expect(result.total).toBe(65_000)
    })
})
