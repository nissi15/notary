import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useClients } from '../../hooks/useClients';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, Phone, Mail, MapPin, Edit, FolderOpen } from 'lucide-react';
import { formatDate } from '../../lib/formatters';
import { motion } from 'framer-motion';
import type { Database } from '../../types/database';

type Client = Database['public']['Tables']['clients']['Row'];

const TYPE_LABELS: Record<string, string> = {
    individual: 'Individual',
    company: 'Company',
    foreigner: 'Foreigner',
};

const STATUS_STYLES: Record<string, string> = {
    new: 'bg-gray-100 text-gray-700',
    documents_pending: 'bg-amber-100 text-amber-800',
    under_review: 'bg-blue-100 text-blue-800',
    ready_to_sign: 'bg-purple-100 text-purple-800',
    signed: 'bg-green-100 text-green-800',
    archived: 'bg-gray-200 text-gray-600',
};

const STATUS_LABELS: Record<string, string> = {
    new: 'New',
    documents_pending: 'Documents Pending',
    under_review: 'Under Review',
    ready_to_sign: 'Ready to Sign',
    signed: 'Signed',
    archived: 'Archived',
};

export function ClientDetail() {
    const { id } = useParams<{ id: string }>();
    const { getClient } = useClients();
    const navigate = useNavigate();
    const [client, setClient] = useState<Client | null>(null);
    const [cases, setCases] = useState<any[]>([]);
    const [clientDocuments, setClientDocuments] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'overview' | 'cases' | 'documents'>('overview');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        (async () => {
            setLoading(true);
            try {
                const c = await getClient(id);
                setClient(c);

                const { data: caseData } = await supabase
                    .from('cases')
                    .select('*')
                    .eq('client_id', id)
                    .order('created_at', { ascending: false });

                setCases(caseData ?? []);

                if (caseData && caseData.length > 0) {
                    const caseIds = caseData.map((c) => c.id);
                    const { data: docsRes } = await supabase
                        .from('documents')
                        .select('*, cases(reference)')
                        .in('case_id', caseIds)
                        .order('created_at', { ascending: false });

                    setClientDocuments(docsRes ?? []);
                } else {
                    setClientDocuments([]);
                }
            } catch {
                navigate('/clients');
            } finally {
                setLoading(false);
            }
        })();
    }, [id]);

    if (loading || !client) {
        return (
            <div className="p-8 text-center text-gray-500">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-3" />
                Loading...
            </div>
        );
    }

    return (
        <div className="p-8">
            <button onClick={() => navigate('/clients')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
                <ArrowLeft size={16} /> Back to clients
            </button>

            {/* Header Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-xl border shadow-sm p-6 mb-6"
            >
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--navy)]">{client.full_name}</h1>
                        <motion.span
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="inline-block mt-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800"
                        >
                            {TYPE_LABELS[client.client_type]}
                        </motion.span>
                        {client.company_name && (
                            <p className="text-gray-600 mt-2">{client.company_name}</p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <motion.button
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/portal/${client.id}`);
                                alert("Client Portal link copied to clipboard");
                            }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-1.5 text-sm border px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Copy Portal Link
                        </motion.button>
                        <motion.button
                            onClick={() => navigate(`/clients/${client.id}/edit`)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="flex items-center gap-1.5 text-sm border px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <Edit size={14} /> Edit
                        </motion.button>
                    </div>
                </div>
                <div className="flex flex-wrap gap-6 mt-4 text-sm text-gray-600">
                    {client.national_id && <span className="font-mono">ID: {client.national_id}</span>}
                    {client.tin_number && <span className="font-mono">TIN: {client.tin_number}</span>}
                    {client.phone && <span className="flex items-center gap-1"><Phone size={14} /> {client.phone}</span>}
                    {client.email && <span className="flex items-center gap-1"><Mail size={14} /> {client.email}</span>}
                    {client.address && <span className="flex items-center gap-1"><MapPin size={14} /> {client.address}</span>}
                </div>
                <p className="text-xs text-gray-400 mt-3">Client since {formatDate(client.created_at)}</p>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-1 border-b mb-6">
                {(['overview', 'cases', 'documents'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {tab === 'overview' ? 'Overview' : tab === 'cases' ? `Cases (${cases.length})` : `Documents (${clientDocuments.length})`}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
            >
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InfoBlock label="Full Name" value={client.full_name} />
                        <InfoBlock label="Type" value={TYPE_LABELS[client.client_type]} />
                        <InfoBlock label="National ID" value={client.national_id ?? '—'} />
                        <InfoBlock label="Nationality" value={client.nationality} />
                        <InfoBlock label="Phone" value={client.phone ?? '—'} />
                        <InfoBlock label="Email" value={client.email ?? '—'} />
                        <InfoBlock label="Address" value={client.address ?? '—'} />
                        {client.notes && <div className="col-span-2"><InfoBlock label="Notes" value={client.notes} /></div>}
                    </div>
                )}

                {activeTab === 'cases' && (
                    <div>
                        {cases.length === 0 ? (
                            <div className="text-center py-16">
                                <FolderOpen className="mx-auto text-gray-300 mb-3" size={48} />
                                <p className="text-gray-500">No cases for this client</p>
                                <Link to={`/cases/new?client_id=${client.id}`} className="text-blue-600 hover:underline text-sm mt-2 inline-block font-medium">
                                    Create a case →
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="flex justify-end">
                                    <Link to={`/cases/new?client_id=${client.id}`} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                                        + New Case
                                    </Link>
                                </div>
                                <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b bg-gray-50/80">
                                                <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Reference</th>
                                                <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Title</th>
                                                <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Service</th>
                                                <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Status</th>
                                                <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cases.map((c: any) => (
                                                <motion.tr
                                                    key={c.id}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="border-b last:border-0 hover:bg-blue-50/50 cursor-pointer transition-colors"
                                                    onClick={() => navigate(`/cases/${c.id}`)}
                                                >
                                                    <td className="px-4 py-3 text-sm font-mono">{c.reference}</td>
                                                    <td className="px-4 py-3 text-sm">{c.title}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">{c.service_type}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${STATUS_STYLES[c.status] ?? ''}`}>
                                                            {STATUS_LABELS[c.status] ?? c.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(c.created_at)}</td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div>
                        {clientDocuments.length === 0 ? (
                            <div className="text-center py-16 text-gray-400">
                                <FolderOpen className="mx-auto text-gray-300 mb-3" size={48} />
                                <p>No documents found across any cases</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b bg-gray-50/80">
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Document Name</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Case Ref</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Type</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Size</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {clientDocuments.map((doc: any, idx: number) => (
                                            <motion.tr
                                                key={doc.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className="border-b last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
                                                onClick={() => navigate(`/cases/${doc.case_id}`)}
                                            >
                                                <td className="px-4 py-3 text-sm font-medium">{doc.name}</td>
                                                <td className="px-4 py-3 text-sm font-mono text-blue-600">{doc.cases?.reference}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${doc.doc_type === 'generated' ? 'bg-purple-100 text-purple-700' : doc.doc_type === 'signed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                        {doc.doc_type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-500">{doc.file_size ? `${(doc.file_size / 1024).toFixed(1)}KB` : '—'}</td>
                                                <td className="px-4 py-3 text-sm text-gray-500">{formatDate(doc.created_at)}</td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </motion.div>
        </div>
    );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
    return (
        <motion.div
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="bg-white rounded-xl border p-4 hover:shadow-md transition-shadow"
        >
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value}</p>
        </motion.div>
    );
}
