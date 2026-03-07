import { describe, it, expect } from 'vitest'
import { DEFAULT_CHECKLISTS } from '../caseChecklist'

describe('DEFAULT_CHECKLISTS', () => {
    const ALL_SERVICE_TYPES = [
        'affidavit', 'acte_de_vente', 'procuration', 'certification_copie',
        'statuts_societe', 'testament', 'contrat_bail', 'reconnaissance_dette',
        'acte_mariage', 'autre'
    ]

    it('has checklists for all service types', () => {
        ALL_SERVICE_TYPES.forEach(type => {
            expect(DEFAULT_CHECKLISTS[type]).toBeDefined()
            expect(Array.isArray(DEFAULT_CHECKLISTS[type])).toBe(true)
        })
    })

    it('each checklist has at least one item', () => {
        ALL_SERVICE_TYPES.forEach(type => {
            expect(DEFAULT_CHECKLISTS[type].length).toBeGreaterThan(0)
        })
    })

    it('all checklist items are non-empty strings', () => {
        ALL_SERVICE_TYPES.forEach(type => {
            DEFAULT_CHECKLISTS[type].forEach(item => {
                expect(typeof item).toBe('string')
                expect(item.trim().length).toBeGreaterThan(0)
            })
        })
    })

    describe('acte_de_vente checklist', () => {
        it('includes key documents for property sale', () => {
            const checklist = DEFAULT_CHECKLISTS.acte_de_vente
            expect(checklist.length).toBeGreaterThanOrEqual(5)

            // Should include title deed and IDs
            const joined = checklist.join(' ').toLowerCase()
            expect(joined).toContain('titre foncier')
            expect(joined).toContain('vendeur')
            expect(joined).toContain('acheteur')
        })
    })

    describe('affidavit checklist', () => {
        it('has the right number of items', () => {
            expect(DEFAULT_CHECKLISTS.affidavit).toHaveLength(3)
        })

        it('includes identity document requirement', () => {
            const joined = DEFAULT_CHECKLISTS.affidavit.join(' ').toLowerCase()
            expect(joined).toContain("carte nationale d'identité")
        })
    })

    describe('testament checklist', () => {
        it('requires witnesses', () => {
            const joined = DEFAULT_CHECKLISTS.testament.join(' ').toLowerCase()
            expect(joined).toContain('témoins')
        })
    })

    describe('procuration checklist', () => {
        it('requires both mandant and mandataire IDs', () => {
            const joined = DEFAULT_CHECKLISTS.procuration.join(' ').toLowerCase()
            expect(joined).toContain('mandant')
            expect(joined).toContain('mandataire')
        })

        it('requires description of powers', () => {
            const joined = DEFAULT_CHECKLISTS.procuration.join(' ').toLowerCase()
            expect(joined).toContain('pouvoirs')
        })
    })

    describe('statuts_societe checklist', () => {
        it('requires proof of capital deposit', () => {
            const joined = DEFAULT_CHECKLISTS.statuts_societe.join(' ').toLowerCase()
            expect(joined).toContain('capital')
        })

        it('requires founder IDs', () => {
            const joined = DEFAULT_CHECKLISTS.statuts_societe.join(' ').toLowerCase()
            expect(joined).toContain('fondateurs')
        })
    })

    describe('certification_copie checklist', () => {
        it('requires original document', () => {
            const joined = DEFAULT_CHECKLISTS.certification_copie.join(' ').toLowerCase()
            expect(joined).toContain('document original')
        })
    })

    it('every checklist ends with a payment item', () => {
        ALL_SERVICE_TYPES.forEach(type => {
            const items = DEFAULT_CHECKLISTS[type]
            const lastItem = items[items.length - 1].toLowerCase()
            expect(lastItem).toContain('frais')
        })
    })
})
