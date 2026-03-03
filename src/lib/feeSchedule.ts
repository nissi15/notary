export const FEE_SCHEDULE: Record<string, (propertyValue?: number) => number> = {
    affidavit: () => 10_000,
    certification_copie: () => 5_000,
    procuration: () => 15_000,
    testament: () => 20_000,
    acte_mariage: () => 15_000,
    reconnaissance_dette: (val = 0) => Math.max(15_000, val * 0.005),
    contrat_bail: (val = 0) => Math.max(20_000, val * 0.005),
    acte_de_vente: (val = 0) => {
        if (val <= 1_000_000) return 50_000;
        if (val <= 5_000_000) return 75_000;
        if (val <= 20_000_000) return 100_000;
        if (val <= 100_000_000) return 150_000;
        return 200_000;
    },
    statuts_societe: () => 50_000,
    autre: () => 10_000,
};

export function calculateFee(
    serviceType: string,
    isPrivate: boolean,
    propertyValue?: number
): { base: number; premium: number; total: number } {
    const fn = FEE_SCHEDULE[serviceType] ?? (() => 10_000);
    const base = fn(propertyValue);
    const premium = isPrivate ? base * 0.30 : 0;
    return { base, premium, total: base + premium };
}
