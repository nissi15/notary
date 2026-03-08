import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuditLog } from '../../hooks/useAuditLog';
import { useAuthStore } from '../../stores/authStore';
import { CaseStatusBadge, SERVICE_LABELS, STATUS_LABELS, STATUS_FLOW } from '../../components/cases/CaseStatusBadge';
import { formatDate, formatRWF } from '../../lib/formatters';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Edit, ChevronRight, Upload, FileText, CreditCard,
    Phone, Mail, User, CheckSquare, Square, Clock, Download, Trash2
} from 'lucide-react';

export function CaseDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { profile, notary } = useAuthStore();
    const { log } = useAuditLog();

    const [caseData, setCaseData] = useState<any>(null);
    const [fee, setFee] = useState<any>(null);
    const [documents, setDocuments] = useState<any[]>([]);
    const [auditEntries, setAuditEntries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'fees' | 'timeline'>('overview');
    const [statusUpdating, setStatusUpdating] = useState(false);

    const fetchAll = useCallback(async () => {
        if (!id) return;
        setLoading(true);

        const [caseRes, feeRes, docsRes, logRes] = await Promise.all([
            supabase.from('cases').select('*, clients!cases_client_id_fkey(*)').eq('id', id).single(),
            supabase.from('fees').select('*').eq('case_id', id).single(),
            supabase.from('documents').select('*').eq('case_id', id).order('created_at', { ascending: false }),
            supabase.from('audit_log').select('*').eq('entity_id', id).order('created_at', { ascending: false }),
        ]);

        if (caseRes.data) setCaseData(caseRes.data);
        if (feeRes.data) setFee(feeRes.data);
        if (docsRes.data) setDocuments(docsRes.data);
        if (logRes.data) setAuditEntries(logRes.data);
        setLoading(false);
    }, [id]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    const advanceStatus = async (targetStatus: string) => {
        if (!caseData || !profile) return;
        setStatusUpdating(true);

        const allowed = STATUS_FLOW[caseData.status] ?? [];
        if (!allowed.includes(targetStatus)) {
            alert('This transition is not allowed.');
            setStatusUpdating(false);
            return;
        }

        if (targetStatus === 'ready_to_sign') {
            const checklist = caseData.checklist ?? [];
            const allDone = Array.isArray(checklist) && checklist.every((c: any) => c.checked);
            if (!allDone) {
                alert('All checklist items must be completed before advancing to "Ready to Sign".');
                setStatusUpdating(false);
                return;
            }
        }

        if (targetStatus === 'signed') {
            const hasFinal = documents.some((d) => d.is_final);
            if (!hasFinal) {
                alert('At least one document must be marked as final before signing.');
                setStatusUpdating(false);
                return;
            }
        }

        const { error } = await supabase
            .from('cases')
            .update({ status: targetStatus as any, updated_at: new Date().toISOString() })
            .eq('id', caseData.id);

        if (!error) {
            await log('status_changed', 'cases', caseData.id, { from: caseData.status, to: targetStatus });
            await fetchAll();
        }
        setStatusUpdating(false);
    };

    const toggleChecklist = async (index: number) => {
        if (!caseData) return;
        const updated = [...(caseData.checklist ?? [])];
        updated[index] = { ...updated[index], checked: !updated[index].checked };

        const { error } = await supabase
            .from('cases')
            .update({ checklist: updated })
            .eq('id', caseData.id);

        if (!error) setCaseData({ ...caseData, checklist: updated });
    };

    const updateNotes = async (notes: string) => {
        if (!caseData) return;
        await supabase.from('cases').update({ notes }).eq('id', caseData.id);
        setCaseData({ ...caseData, notes });
        await log('case_note_updated', 'cases', caseData.id);
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !notary || !caseData) return;

        const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
        if (file.size > MAX_FILE_SIZE) {
            alert('File size must be under 10 MB.');
            return;
        }

        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
            alert('Only PDF, JPEG, PNG, and DOCX files are allowed.');
            return;
        }

        const filePath = `${notary.id}/${caseData.id}/${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file);
        if (uploadError) { alert(uploadError.message); return; }

        const { data, error } = await supabase.from('documents').insert({
            case_id: caseData.id,
            notary_id: notary.id,
            name: file.name,
            doc_type: 'upload',
            file_path: filePath,
            file_size: file.size,
            mime_type: file.type,
            uploaded_by: profile?.id,
        }).select().single();

        if (!error && data) {
            await log('document_uploaded', 'documents', data.id, { name: file.name, size: file.size });
            await fetchAll();
        }
    };

    const markPayment = async (method: string, ref: string) => {
        if (!fee) return;
        const { error } = await supabase.from('fees').update({
            paid: true,
            paid_at: new Date().toISOString(),
            payment_method: method as any,
            payment_ref: ref,
        }).eq('id', fee.id);

        if (!error) {
            await log('payment_recorded', 'fees', fee.id, { amount: fee.total_amount, method });
            await fetchAll();
        }
    };

    const toggleDocumentFinal = async (docId: string, current: boolean) => {
        const { error } = await supabase.from('documents').update({ is_final: !current }).eq('id', docId);
        if (!error) {
            await log('document_updated', 'documents', docId, { is_final: !current });
            await fetchAll();
        }
    };

    const markDocumentSigned = async (docId: string) => {
        const { error } = await supabase.from('documents').update({ doc_type: 'signed' }).eq('id', docId);
        if (!error) {
            await log('document_signed', 'documents', docId);
            await fetchAll();
        }
    };

    if (loading || !caseData) {
        return (
            <div className="p-8 text-center text-gray-500">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-3" />
                Loading case...
            </div>
        );
    }

    const client = caseData.clients;
    const checklist = caseData.checklist ?? [];
    const nextStatuses = STATUS_FLOW[caseData.status] ?? [];
    const isNotary = profile?.role === 'notary';
    const checklistDone = checklist.filter((i: any) => i.checked).length;

    return (
        <div className="p-4 sm:p-8">
            <button onClick={() => navigate('/cases')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
                <ArrowLeft size={16} /> Back to cases
            </button>

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white rounded-xl border shadow-sm p-6 mb-6"
            >
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm text-gray-400 font-mono">{caseData.reference}</p>
                        <h1 className="text-2xl font-bold text-[var(--navy)] mt-1">{caseData.title}</h1>
                        <div className="flex items-center gap-3 mt-2.5">
                            <CaseStatusBadge status={caseData.status} />
                            <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-medium">
                                {SERVICE_LABELS[caseData.service_type]}
                            </span>
                            <span className="text-xs text-gray-400">Created {formatDate(caseData.created_at)}</span>
                        </div>
                    </div>
                </div>

                {/* Action Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex flex-wrap gap-2 mt-4 pt-4 border-t"
                >
                    {isNotary && nextStatuses.length > 0 && nextStatuses.map((s) => (
                        <motion.button
                            key={s}
                            onClick={() => advanceStatus(s)}
                            disabled={statusUpdating}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 shadow-sm transition-colors"
                        >
                            <ChevronRight size={14} /> {STATUS_LABELS[s]}
                        </motion.button>
                    ))}
                    <label className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors">
                        <Upload size={14} /> Upload
                        <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.docx" onChange={handleFileUpload} />
                    </label>
                    {isNotary && (
                        <motion.button
                            onClick={() => navigate(`/cases/${caseData.id}/edit`)}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border hover:bg-gray-50 transition-colors"
                        >
                            <Edit size={14} /> Edit
                        </motion.button>
                    )}
                </motion.div>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-1 border-b mb-6">
                {(['overview', 'documents', 'fees', 'timeline'] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {tab === 'overview' ? 'Overview' : tab === 'documents' ? `Documents (${documents.length})` : tab === 'fees' ? 'Fees' : 'Timeline'}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {/* TAB 1: Overview */}
                {activeTab === 'overview' && (
                    <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                        {/* Client Card */}
                        <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
                            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-1.5"><User size={16} /> Client</h3>
                            {client && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                    <div><span className="text-gray-500">Name:</span> <span className="font-medium ml-1">{client.full_name}</span></div>
                                    {client.national_id && <div><span className="text-gray-500">ID:</span> <span className="font-mono ml-1">{client.national_id}</span></div>}
                                    {client.phone && <div className="flex items-center gap-1"><Phone size={12} className="text-gray-400" /> {client.phone}</div>}
                                    {client.email && <div className="flex items-center gap-1"><Mail size={12} className="text-gray-400" /> {client.email}</div>}
                                </div>
                            )}
                        </motion.div>

                        {/* Due Date */}
                        {caseData.due_date && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className={`rounded-xl border p-4 flex items-center gap-2 ${new Date(caseData.due_date) < new Date() && !['signed', 'archived'].includes(caseData.status)
                                    ? 'bg-red-50 border-red-200 text-red-700'
                                    : 'bg-white'
                                    }`}
                            >
                                <Clock size={16} />
                                <span className="text-sm">Due: <strong>{formatDate(caseData.due_date)}</strong></span>
                                {new Date(caseData.due_date) < new Date() && !['signed', 'archived'].includes(caseData.status) && (
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded-full ml-2 font-medium"
                                    >
                                        Overdue
                                    </motion.span>
                                )}
                            </motion.div>
                        )}

                        {/* Checklist */}
                        <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold text-gray-900">Checklist</h3>
                                <span className="text-xs text-gray-400">{checklistDone}/{checklist.length} complete</span>
                            </div>
                            {/* Progress bar */}
                            <div className="w-full h-1.5 bg-gray-100 rounded-full mb-4 overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${checklist.length > 0 ? (checklistDone / checklist.length) * 100 : 0}%` }}
                                    transition={{ duration: 0.6, ease: 'easeOut' }}
                                    className={`h-full rounded-full ${checklistDone === checklist.length && checklist.length > 0 ? 'bg-green-500' : 'bg-blue-500'}`}
                                />
                            </div>
                            <div className="space-y-1.5">
                                {checklist.map((item: any, idx: number) => (
                                    <motion.button
                                        key={idx}
                                        onClick={() => toggleChecklist(idx)}
                                        whileHover={{ x: 2 }}
                                        className="flex items-center gap-2 w-full text-left text-sm hover:bg-gray-50 p-1.5 rounded-lg transition-colors"
                                    >
                                        <motion.div animate={{ scale: item.checked ? [1, 1.2, 1] : 1 }} transition={{ duration: 0.2 }}>
                                            {item.checked ? <CheckSquare size={18} className="text-green-600" /> : <Square size={18} className="text-gray-400" />}
                                        </motion.div>
                                        <span className={item.checked ? 'line-through text-gray-400' : 'text-gray-700'}>{item.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                        </motion.div>

                        {/* Notes */}
                        <div className="bg-white rounded-xl border p-5">
                            <h3 className="text-sm font-semibold text-gray-900 mb-2">Notes</h3>
                            <textarea
                                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
                                rows={3}
                                defaultValue={caseData.notes ?? ''}
                                onBlur={(e) => updateNotes(e.target.value)}
                                placeholder="Add notes..."
                            />
                        </div>
                    </motion.div>
                )}

                {/* TAB 2: Documents */}
                {activeTab === 'documents' && (
                    <motion.div key="documents" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        {documents.length === 0 ? (
                            <div className="text-center py-16">
                                <FileText className="mx-auto text-gray-300 mb-3" size={48} />
                                <p className="text-gray-500">No documents yet</p>
                                <p className="text-gray-400 text-sm mt-1">Upload a document using the button above</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
                                <table className="w-full min-w-[600px]">
                                    <thead>
                                        <tr className="border-b bg-gray-50/80">
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Name</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Type</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Size</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Date</th>
                                            <th className="text-left text-xs font-semibold uppercase text-gray-500 px-4 py-3 tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documents.map((doc, i) => (
                                            <motion.tr
                                                key={doc.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="border-b last:border-0 hover:bg-gray-50 transition-colors"
                                            >
                                                <td className="px-4 py-3.5 text-sm font-medium">{doc.name}</td>
                                                <td className="px-4 py-3.5">
                                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${doc.doc_type === 'generated' ? 'bg-purple-100 text-purple-700' : doc.doc_type === 'signed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {doc.doc_type}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-sm text-gray-500">{doc.file_size ? `${(doc.file_size / 1024).toFixed(1)}KB` : '—'}</td>
                                                <td className="px-4 py-3.5 text-sm text-gray-500">{formatDate(doc.created_at)}</td>
                                                <td className="px-4 py-3.5 flex gap-2">
                                                    <button className="text-gray-400 hover:text-blue-600 transition-colors" title="Download" aria-label="Download document"><Download size={16} /></button>
                                                    {isNotary && (
                                                        <>
                                                            <button
                                                                onClick={() => toggleDocumentFinal(doc.id, doc.is_final)}
                                                                className={`transition-colors ${doc.is_final ? 'text-blue-600' : 'text-gray-400 hover:text-blue-600'}`}
                                                                title={doc.is_final ? "Mark as draft" : "Mark as final"}
                                                                aria-label={doc.is_final ? "Mark as draft" : "Mark as final"}
                                                            >
                                                                <CheckSquare size={16} />
                                                            </button>
                                                            {doc.doc_type !== 'signed' && (
                                                                <button
                                                                    onClick={() => markDocumentSigned(doc.id)}
                                                                    className="text-gray-400 hover:text-green-600 transition-colors"
                                                                    title="Mark as signed"
                                                                    aria-label="Mark as signed"
                                                                >
                                                                    <FileText size={16} />
                                                                </button>
                                                            )}
                                                            <button className="text-gray-400 hover:text-red-600 transition-colors" title="Delete" aria-label="Delete document"><Trash2 size={16} /></button>
                                                        </>
                                                    )}
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
                )}

                {/* TAB 3: Fees */}
                {activeTab === 'fees' && fee && (
                    <motion.div key="fees" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                        <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border p-6 hover:shadow-md transition-shadow">
                            <h3 className="text-sm font-semibold text-gray-900 mb-4">Fee Breakdown</h3>
                            <div className="space-y-2.5 text-sm">
                                <div className="flex justify-between"><span className="text-gray-500">Base Fee</span><span className="font-medium">{formatRWF(fee.base_amount)}</span></div>
                                {fee.premium_pct > 0 && (
                                    <div className="flex justify-between"><span className="text-gray-500">Private Premium ({(fee.premium_pct * 100).toFixed(0)}%)</span><span className="font-medium">{formatRWF(fee.premium_amount)}</span></div>
                                )}
                                <div className="flex justify-between pt-3 border-t font-bold text-base">
                                    <span>Total</span>
                                    <span>{formatRWF(fee.total_amount)}</span>
                                </div>
                            </div>
                        </motion.div>

                        <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">Payment Status</h3>
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${fee.paid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}
                                >
                                    {fee.paid ? 'Paid' : 'Unpaid'}
                                </motion.span>
                            </div>
                            {fee.paid ? (
                                <div className="text-sm text-gray-600 space-y-1">
                                    <p>Method: <span className="capitalize">{fee.payment_method?.replace('_', ' ')}</span></p>
                                    {fee.payment_ref && <p>Reference: {fee.payment_ref}</p>}
                                    {fee.paid_at && <p>Paid on: {formatDate(fee.paid_at)}</p>}
                                </div>
                            ) : (
                                <PaymentForm onPay={markPayment} />
                            )}
                        </motion.div>
                    </motion.div>
                )}

                {/* TAB 4: Timeline */}
                {activeTab === 'timeline' && (
                    <motion.div key="timeline" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
                        {auditEntries.length === 0 ? (
                            <p className="text-center py-16 text-gray-400">No events recorded yet</p>
                        ) : (
                            auditEntries.map((entry, i) => (
                                <motion.div
                                    key={entry.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="flex gap-3 bg-white rounded-xl border p-4 hover:shadow-sm transition-shadow"
                                >
                                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                        <Clock size={14} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900 capitalize">{entry.action.replace(/_/g, ' ')}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {formatDate(entry.created_at)} • {entry.entity}
                                            {entry.details && Object.keys(entry.details).length > 0 && (
                                                <span className="ml-2 text-gray-400">
                                                    {JSON.stringify(entry.details)}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}

function PaymentForm({ onPay }: { onPay: (method: string, ref: string) => void }) {
    const [method, setMethod] = useState('cash');
    const [ref, setRef] = useState('');

    return (
        <div className="space-y-3">
            <select className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">Cash</option>
                <option value="mobile_money">Mobile Money</option>
                <option value="bank_transfer">Bank Transfer</option>
            </select>
            <input
                type="text"
                placeholder="Payment reference (optional)"
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={ref}
                onChange={(e) => setRef(e.target.value)}
            />
            <motion.button
                onClick={() => onPay(method, ref)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-[var(--green)] text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-green-700 shadow-lg shadow-green-600/20 transition-colors"
            >
                <CreditCard size={14} className="inline mr-1.5" /> Confirm Payment
            </motion.button>
        </div>
    );
}
