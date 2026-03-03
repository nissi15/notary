import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCases } from '../../hooks/useCases';
import { useClients } from '../../hooks/useClients';
import { useAuditLog } from '../../hooks/useAuditLog';
import { useAuthStore } from '../../stores/authStore';
import { calculateFee } from '../../lib/feeSchedule';
import { formatRWF } from '../../lib/formatters';
import { DEFAULT_CHECKLISTS } from '../../lib/caseChecklist';
import { supabase } from '../../lib/supabase';
import { SERVICE_LABELS } from '../../components/cases/CaseStatusBadge';
import { ArrowLeft, Search, Plus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const slideVariants = {
    enter: { opacity: 0, x: 30 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
};

export function CaseNew() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { createCase } = useCases();
    const { clients, loading: clientsLoading } = useClients();
    const { notary } = useAuthStore();
    const { log } = useAuditLog();

    const initialClientId = searchParams.get('client_id') || '';

    const [step, setStep] = useState(initialClientId ? 2 : 1);
    const [selectedClientId, setSelectedClientId] = useState(initialClientId);
    const [clientSearch, setClientSearch] = useState('');
    const [serviceType, setServiceType] = useState('');
    const [form, setForm] = useState({
        title: '',
        description: '',
        property_value: '',
        due_date: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const filteredClients = clients.filter((c) =>
        c.full_name.toLowerCase().includes(clientSearch.toLowerCase()) ||
        (c.national_id && c.national_id.includes(clientSearch))
    );

    const selectedClient = clients.find((c) => c.id === selectedClientId);
    const needsPropertyValue = ['acte_de_vente', 'contrat_bail', 'reconnaissance_dette'].includes(serviceType);

    const fee = serviceType
        ? calculateFee(serviceType, notary?.type === 'private', form.property_value ? Number(form.property_value) : undefined)
        : null;

    const handleSubmit = async () => {
        setError('');
        setSubmitting(true);

        try {
            const checklist = (DEFAULT_CHECKLISTS[serviceType] ?? DEFAULT_CHECKLISTS.autre).map((item) => ({
                label: item,
                checked: false,
            }));

            const caseData = await createCase({
                client_id: selectedClientId,
                service_type: serviceType,
                title: form.title,
                description: form.description || undefined,
                property_value: form.property_value ? Number(form.property_value) : undefined,
                due_date: form.due_date || undefined,
                checklist,
            });

            if (fee && notary) {
                await supabase.from('fees').insert({
                    case_id: caseData.id,
                    notary_id: notary.id,
                    base_amount: fee.base,
                    premium_pct: notary.type === 'private' ? 0.30 : 0,
                });
            }

            await log('case_created', 'cases', caseData.id, { service_type: serviceType });
            navigate(`/cases/${caseData.id}`);
        } catch (err: any) {
            setError(err.message || 'Error creating case');
        } finally {
            setSubmitting(false);
        }
    };

    const stepLabels = ['Client', 'Service', 'Details', 'Review'];

    return (
        <div className="p-8 max-w-2xl">
            <button onClick={() => navigate('/cases')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
                <ArrowLeft size={16} /> Back to cases
            </button>
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold text-[var(--navy)] mb-6"
            >
                New Case
            </motion.h1>

            {/* Step Indicator */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-1 mb-8"
            >
                {stepLabels.map((label, i) => {
                    const s = i + 1;
                    return (
                        <div key={s} className="flex items-center gap-1">
                            <div className="flex flex-col items-center">
                                <motion.div
                                    animate={{
                                        scale: s === step ? 1.1 : 1,
                                        backgroundColor: s < step ? '#15803D' : s === step ? '#1D4ED8' : '#e5e7eb',
                                    }}
                                    transition={{ duration: 0.3 }}
                                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
                                    style={{ color: s > step ? '#9ca3af' : 'white' }}
                                >
                                    {s < step ? <Check size={16} /> : s}
                                </motion.div>
                                <span className={`text-[10px] mt-1 font-medium ${s === step ? 'text-blue-600' : 'text-gray-400'}`}>{label}</span>
                            </div>
                            {s < 4 && (
                                <div className={`w-12 h-0.5 mt-[-12px] rounded ${s < step ? 'bg-green-400' : 'bg-gray-200'}`} />
                            )}
                        </div>
                    );
                })}
            </motion.div>

            <div className="bg-white rounded-xl border shadow-sm p-6 overflow-hidden">
                {error && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200 mb-4">
                        {error}
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                    {/* Step 1: Select Client */}
                    {step === 1 && (
                        <motion.div key="step1" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Select a Client</h2>
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search clients..."
                                    className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={clientSearch}
                                    onChange={(e) => setClientSearch(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2 max-h-64 overflow-auto">
                                {clientsLoading ? (
                                    <p className="text-sm text-gray-500 py-4 text-center">Loading...</p>
                                ) : filteredClients.length === 0 ? (
                                    <p className="text-sm text-gray-500 py-4 text-center">No clients found</p>
                                ) : (
                                    filteredClients.map((c) => (
                                        <motion.button
                                            key={c.id}
                                            type="button"
                                            whileHover={{ scale: 1.01 }}
                                            onClick={() => { setSelectedClientId(c.id); setStep(2); }}
                                            className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${selectedClientId === c.id ? 'border-blue-500 bg-blue-50 shadow-sm' : 'hover:bg-gray-50'
                                                }`}
                                        >
                                            <p className="text-sm font-medium">{c.full_name}</p>
                                            <p className="text-xs text-gray-500">{c.national_id ?? c.company_name ?? ''}</p>
                                        </motion.button>
                                    ))
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => navigate('/clients/new')}
                                className="mt-4 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                <Plus size={14} /> Create a new client
                            </button>
                        </motion.div>
                    )}

                    {/* Step 2: Service Type */}
                    {step === 2 && (
                        <motion.div key="step2" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Type</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {Object.entries(SERVICE_LABELS).map(([key, label]) => (
                                    <motion.button
                                        key={key}
                                        type="button"
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => { setServiceType(key); setStep(3); }}
                                        className={`text-left px-4 py-3 rounded-lg border transition-all text-sm ${serviceType === key ? 'border-blue-500 bg-blue-50 font-medium shadow-sm' : 'hover:bg-gray-50'
                                            }`}
                                    >
                                        {label}
                                    </motion.button>
                                ))}
                            </div>
                            <div className="flex justify-between mt-6">
                                <button type="button" onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3: Details */}
                    {step === 3 && (
                        <motion.div key="step3" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Details</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={form.title}
                                        placeholder={`${SERVICE_LABELS[serviceType]} — ${selectedClient?.full_name ?? ''}`}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea
                                        className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        rows={3}
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    />
                                </div>
                                {needsPropertyValue && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Property Value (RWF)</label>
                                        <input
                                            type="number"
                                            className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={form.property_value}
                                            onChange={(e) => setForm({ ...form, property_value: e.target.value })}
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={form.due_date}
                                        onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between mt-6">
                                <button type="button" onClick={() => setStep(2)} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if (!form.title) { setError('Title is required'); return; }
                                        setError('');
                                        setStep(4);
                                    }}
                                    className="bg-[var(--blue)] text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                                >
                                    Next →
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 4: Confirmation */}
                    {step === 4 && fee && (
                        <motion.div key="step4" variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Review & Confirm</h2>
                            <div className="space-y-3 text-sm">
                                <SummaryRow label="Client" value={selectedClient?.full_name ?? ''} />
                                <SummaryRow label="Service" value={SERVICE_LABELS[serviceType] ?? serviceType} />
                                <SummaryRow label="Title" value={form.title} />
                                {form.description && <SummaryRow label="Description" value={form.description} />}
                                {form.due_date && <SummaryRow label="Due Date" value={form.due_date} />}
                                <hr className="my-3" />
                                <SummaryRow label="Base Fee" value={formatRWF(fee.base)} />
                                {fee.premium > 0 && <SummaryRow label="Private Premium (30%)" value={formatRWF(fee.premium)} />}
                                <div className="flex justify-between font-bold text-base pt-2 border-t">
                                    <span>Total Fee</span>
                                    <span>{formatRWF(fee.total)}</span>
                                </div>
                            </div>
                            <div className="flex justify-between mt-8">
                                <button type="button" onClick={() => setStep(3)} className="text-sm text-gray-500 hover:text-gray-700">← Back</button>
                                <motion.button
                                    type="button"
                                    onClick={handleSubmit}
                                    disabled={submitting}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="bg-[var(--green)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50 shadow-lg shadow-green-600/20"
                                >
                                    {submitting ? 'Creating...' : 'Create Case'}
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between">
            <span className="text-gray-500">{label}</span>
            <span className="text-gray-900 font-medium">{value}</span>
        </div>
    );
}
