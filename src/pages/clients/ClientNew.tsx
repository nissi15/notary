import { useState } from 'react';
import { useClients } from '../../hooks/useClients';
import { useAuditLog } from '../../hooks/useAuditLog';
import { useNavigate } from 'react-router-dom';
import { validateRwandanId } from '../../lib/formatters';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export function ClientNew() {
    const { createClient, checkDuplicate } = useClients();
    const { log } = useAuditLog();
    const navigate = useNavigate();

    const [clientType, setClientType] = useState<'individual' | 'company' | 'foreigner'>('individual');
    const [form, setForm] = useState({
        full_name: '',
        national_id: '',
        company_name: '',
        tin_number: '',
        phone: '',
        email: '',
        address: '',
        nationality: 'Rwandan',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            if (clientType === 'individual' && form.national_id) {
                if (!validateRwandanId(form.national_id)) {
                    setError('National ID must be exactly 16 digits.');
                    setSubmitting(false);
                    return;
                }
                const isDuplicate = await checkDuplicate(form.national_id);
                if (isDuplicate) {
                    setError('A client with this national ID already exists.');
                    setSubmitting(false);
                    return;
                }
            }

            const data = await createClient({
                client_type: clientType,
                full_name: clientType === 'company' ? form.company_name || form.full_name : form.full_name,
                national_id: clientType !== 'company' ? form.national_id || null : null,
                company_name: clientType === 'company' ? form.company_name : null,
                tin_number: clientType === 'company' ? form.tin_number : null,
                phone: form.phone || null,
                email: form.email || null,
                address: form.address || null,
                nationality: form.nationality,
            });

            await log('client_created', 'clients', data.id);
            navigate(`/clients/${data.id}`);
        } catch (err: any) {
            setError(err.message || 'Error creating client');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="p-8 max-w-2xl">
            <button onClick={() => navigate('/clients')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors">
                <ArrowLeft size={16} /> Back to clients
            </button>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <h1 className="text-2xl font-bold text-[var(--navy)] mb-6">New Client</h1>

                <div className="bg-white rounded-xl border shadow-sm p-6">
                    {/* Type selector */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Client Type</label>
                        <div className="flex gap-2">
                            {(['individual', 'company', 'foreigner'] as const).map((t) => (
                                <motion.button
                                    key={t}
                                    type="button"
                                    onClick={() => setClientType(t)}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className={`px-4 py-2.5 rounded-lg text-sm font-medium border transition-all ${clientType === t
                                            ? 'bg-[var(--blue)] text-white border-blue-700 shadow-lg shadow-blue-600/20'
                                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    {t === 'individual' ? 'Individual' : t === 'company' ? 'Company' : 'Foreigner'}
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                                className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                            >
                                {error}
                            </motion.div>
                        )}

                        {clientType === 'company' ? (
                            <>
                                <Field label="Company Name *" value={form.company_name} onChange={(v) => update('company_name', v)} required />
                                <Field label="TIN Number *" value={form.tin_number} onChange={(v) => update('tin_number', v)} required />
                                <Field label="Representative Name" value={form.full_name} onChange={(v) => update('full_name', v)} />
                            </>
                        ) : (
                            <>
                                <Field label="Full Name *" value={form.full_name} onChange={(v) => update('full_name', v)} required />
                                <Field
                                    label="National ID"
                                    value={form.national_id}
                                    onChange={(v) => update('national_id', v)}
                                    placeholder={clientType === 'individual' ? '16 digits' : ''}
                                />
                                {clientType === 'foreigner' && (
                                    <Field label="Nationality" value={form.nationality} onChange={(v) => update('nationality', v)} />
                                )}
                            </>
                        )}

                        <Field label="Phone" value={form.phone} onChange={(v) => update('phone', v)} />
                        <Field label="Email" type="email" value={form.email} onChange={(v) => update('email', v)} />
                        <Field label="Address" value={form.address} onChange={(v) => update('address', v)} />

                        <div className="pt-4">
                            <motion.button
                                type="submit"
                                disabled={submitting}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full bg-[var(--blue)] text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-600/20 transition-colors"
                            >
                                {submitting ? 'Saving...' : 'Save Client'}
                            </motion.button>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}

function Field({
    label, value, onChange, type = 'text', required = false, placeholder = '',
}: {
    label: string; value: string; onChange: (val: string) => void; type?: string; required?: boolean; placeholder?: string;
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                type={type}
                required={required}
                placeholder={placeholder}
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
