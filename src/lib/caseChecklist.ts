export const DEFAULT_CHECKLISTS: Record<string, string[]> = {
    affidavit: [
        'Copie de la carte nationale d\'identité du déclarant',
        'Brouillon de la déclaration approuvé',
        'Frais de dossier payés',
    ],
    acte_de_vente: [
        'Titre foncier (copie)',
        'Carte d\'identité du vendeur',
        'Carte d\'identité de l\'acheteur',
        'Preuve de paiement du prix de vente',
        'Certificat de situation hypothécaire',
        'Frais notariaux payés',
    ],
    procuration: [
        'Carte d\'identité du mandant',
        'Carte d\'identité du mandataire',
        'Description précise des pouvoirs accordés',
        'Frais payés',
    ],
    certification_copie: [
        'Document original',
        'Copie à certifier conforme',
        'Frais payés',
    ],
    statuts_societe: [
        'Projet de statuts approuvé',
        'Cartes d\'identité des fondateurs',
        'Preuve de dépôt du capital',
        'Frais payés',
    ],
    testament: [
        'Carte d\'identité du testateur',
        'Certificats médicaux si nécessaire',
        'Témoins présents (2 min)',
        'Frais payés',
    ],
    contrat_bail: [
        'Titre de propriété du bailleur',
        'Carte d\'identité des parties',
        'Contrat rédigé et lu aux parties',
        'Frais payés',
    ],
    reconnaissance_dette: [
        'Contrat ou preuve de la dette',
        'Carte d\'identité des parties',
        'Frais payés',
    ],
    acte_mariage: [
        'Certificat de naissance',
        'Attestation de célibat',
        'Témoins',
        'Frais payés',
    ],
    autre: [
        'Cartes d\'identité',
        'Documents justificatifs de la demande',
        'Frais payés',
    ]
};
