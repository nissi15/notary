import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { validateEmail, validatePassword, validateLicenseNumber, validateRequired } from '../../lib/validators';

export function Register() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '',
        officeName: '',
        licenseNumber: '',
        type: 'public',
        phone: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Client-side validation
        const nameCheck = validateRequired(formData.fullName, 'Full Name');
        if (!nameCheck.valid) { setError(nameCheck.error!); return; }

        const officeCheck = validateRequired(formData.officeName, 'Office Name');
        if (!officeCheck.valid) { setError(officeCheck.error!); return; }

        const licenseCheck = validateLicenseNumber(formData.licenseNumber);
        if (!licenseCheck.valid) { setError(licenseCheck.error!); return; }

        const emailCheck = validateEmail(formData.email);
        if (!emailCheck.valid) { setError(emailCheck.error!); return; }

        const passwordCheck = validatePassword(formData.password);
        if (!passwordCheck.valid) { setError(passwordCheck.error!); return; }

        setLoading(true);

        // Trim all inputs before sending
        const trimmed = {
            email: formData.email.trim(),
            fullName: formData.fullName.trim(),
            officeName: formData.officeName.trim(),
            licenseNumber: formData.licenseNumber.trim(),
            phone: formData.phone.trim(),
            type: formData.type,
        };

        // 1. Create auth user
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: trimmed.email,
            password: formData.password,
        });

        if (authError) { setError(authError.message); setLoading(false); return; }
        if (!authData.user) { setLoading(false); return; }

        // 2. Insert into notaries
        const { data: notaryData, error: notaryError } = await supabase
            .from('notaries')
            .insert({
                owner_id: authData.user.id,
                office_name: trimmed.officeName,
                notary_name: trimmed.fullName,
                license_number: trimmed.licenseNumber,
                type: trimmed.type as 'public' | 'private',
                phone: trimmed.phone || null,
            })
            .select()
            .single();

        if (notaryError) { setError(notaryError.message); setLoading(false); return; }

        // 3. Insert into profiles
        const { error: profileError } = await supabase
            .from('profiles')
            .insert({
                id: authData.user.id,
                notary_id: notaryData.id,
                full_name: trimmed.fullName,
                role: 'notary',
                phone: trimmed.phone || null,
            });

        if (profileError) { setError(profileError.message); setLoading(false); return; }

        navigate('/login');
    };

    const update = (key: string, value: string) => setFormData((f) => ({ ...f, [key]: value }));

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="w-full max-w-2xl mx-auto"
            >
                <h2 className="text-center text-4xl font-black tracking-tight text-[var(--navy)]">
                    NOTARE
                </h2>
                <p className="mt-2 text-center text-sm text-gray-500">
                    Create your digital notary office
                </p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
                className="mt-8 w-full max-w-2xl mx-auto mb-12"
            >
                <div className="bg-white/80 backdrop-blur-sm py-8 px-6 shadow-xl shadow-blue-900/5 sm:rounded-2xl sm:px-10 border border-white/60">
                    <form className="space-y-6" onSubmit={handleRegister}>
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
                                {error}
                            </motion.div>
                        )}

                        <div>
                            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-4">Notary Information</h3>
                            <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                                <Field label="Full Name *" value={formData.fullName} onChange={(v) => update('fullName', v)} required />
                                <Field label="Office Name *" value={formData.officeName} onChange={(v) => update('officeName', v)} required />
                                <Field label="License Number *" value={formData.licenseNumber} onChange={(v) => update('licenseNumber', v)} required />
                                <Field label="Phone" value={formData.phone} onChange={(v) => update('phone', v)} />
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Notary Type</label>
                                    <select
                                        className="block w-full rounded-lg border-gray-200 shadow-sm p-2.5 border text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                                        value={formData.type}
                                        onChange={(e) => update('type', e.target.value)}
                                    >
                                        <option value="public">Public</option>
                                        <option value="private">Private</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <hr className="my-6 border-gray-100" />

                        <div>
                            <h3 className="text-xs font-bold uppercase text-gray-400 tracking-widest mb-4">Account Credentials</h3>
                            <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-2">
                                <Field label="Email Address *" type="email" value={formData.email} onChange={(v) => update('email', v)} required placeholder="you@office.com" />
                                <div>
                                    <Field label="Password *" type="password" value={formData.password} onChange={(v) => update('password', v)} required placeholder="••••••••" />
                                    <p className="text-xs text-gray-400 mt-1">Min. 8 chars, uppercase, lowercase, and number</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2">
                            <motion.button
                                type="submit"
                                disabled={loading}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                className="flex w-full justify-center rounded-lg bg-[var(--blue)] py-3 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50 transition-colors"
                            >
                                {loading ? 'Creating account...' : 'Create Account'}
                            </motion.button>
                        </div>

                        <div className="text-sm text-center pt-4">
                            <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                                ← Already have an account? Sign in
                            </Link>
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
    label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; placeholder?: string;
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                type={type}
                required={required}
                placeholder={placeholder}
                className="block w-full rounded-lg border-gray-200 shadow-sm p-2.5 border text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
