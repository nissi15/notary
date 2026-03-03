import { motion } from 'framer-motion';

export const STATUS_STYLES: Record<string, string> = {
    new: 'bg-gray-100 text-gray-700',
    documents_pending: 'bg-amber-100 text-amber-800',
    under_review: 'bg-blue-100 text-blue-800',
    ready_to_sign: 'bg-purple-100 text-purple-800',
    signed: 'bg-green-100 text-green-800',
    archived: 'bg-gray-200 text-gray-600',
};

export const STATUS_LABELS: Record<string, string> = {
    new: 'New',
    documents_pending: 'Documents Pending',
    under_review: 'Under Review',
    ready_to_sign: 'Ready to Sign',
    signed: 'Signed',
    archived: 'Archived',
};

export const SERVICE_LABELS: Record<string, string> = {
    affidavit: 'Affidavit',
    acte_de_vente: 'Deed of Sale',
    procuration: 'Power of Attorney',
    certification_copie: 'Certified Copy',
    statuts_societe: 'Articles of Association',
    testament: 'Will',
    contrat_bail: 'Lease Agreement',
    reconnaissance_dette: 'Acknowledgment of Debt',
    acte_mariage: 'Marriage Certificate',
    autre: 'Other',
};

export const STATUS_FLOW: Record<string, string[]> = {
    new: ['documents_pending', 'archived'],
    documents_pending: ['under_review', 'new'],
    under_review: ['ready_to_sign', 'documents_pending'],
    ready_to_sign: ['signed', 'under_review'],
    signed: ['archived'],
    archived: [],
};

export function CaseStatusBadge({ status }: { status: string }) {
    return (
        <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full ${STATUS_STYLES[status] ?? ''}`}
        >
            {STATUS_LABELS[status] ?? status}
        </motion.span>
    );
}
