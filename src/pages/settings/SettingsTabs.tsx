import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../lib/supabase';
import { Building, User, Shield, Save, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const RWANDA_PROVINCES = ['Kigali City', 'Eastern Province', 'Western Province', 'Northern Province', 'Southern Province'];

const DISTRICTS: Record<string, string[]> = {
    'Kigali City': ['Gasabo', 'Kicukiro', 'Nyarugenge'],
    'Eastern Province': ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
    'Western Province': ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
    'Northern Province': ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
    'Southern Province': ['Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango'],
};

const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'rw', label: 'Kinyarwanda' },
];

type TabId = 'office' | 'profile' | 'security';

export function SettingsTabs() {
    const { t, i18n } = useTranslation();
    const { notary, profile } = useAuthStore();
    const [activeTab, setActiveTab] = useState<TabId>('office');
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    const [officeForm, setOfficeForm] = useState({
        office_name: '',
        notary_name: '',
        license_number: '',
        type: 'public' as 'public' | 'private',
        office_address: '',
        province: '',
        district: '',
        phone: '',
        email: '',
    });

    const [profileForm, setProfileForm] = useState({
        full_name: '',
        phone: '',
    });

    const [securityForm, setSecurityForm] = useState({
        newPassword: '',
        confirmPassword: '',
    });

    useEffect(() => {
        if (notary) {
            const addressParts = (notary.office_address ?? '').split(', ');
            setOfficeForm({
                office_name: notary.office_name,
                notary_name: notary.notary_name,
                license_number: notary.license_number,
                type: notary.type,
                office_address: addressParts[0] ?? '',
                province: addressParts[2] ?? '',
                district: addressParts[1] ?? '',
                phone: notary.phone ?? '',
                email: notary.email ?? '',
            });
        }
        if (profile) {
            setProfileForm({
                full_name: profile.full_name,
                phone: profile.phone ?? '',
            });
        }
    }, [notary, profile]);

    const saveOffice = async () => {
        if (!notary) return;
        setSaving(true);
        setMessage('');
        const fullAddress = [officeForm.office_address, officeForm.district, officeForm.province].filter(Boolean).join(', ');
        const { error } = await supabase
            .from('notaries')
            .update({
                office_name: officeForm.office_name,
                notary_name: officeForm.notary_name,
                type: officeForm.type,
                office_address: fullAddress || null,
                phone: officeForm.phone || null,
                email: officeForm.email || null,
            })
            .eq('id', notary.id);
        setSaving(false);
        setMessage(error ? error.message : t('settings.officeSaved'));
    };

    const saveProfile = async () => {
        if (!profile) return;
        setSaving(true);
        setMessage('');
        const { error } = await supabase
            .from('profiles')
            .update({
                full_name: profileForm.full_name,
                phone: profileForm.phone || null,
            })
            .eq('id', profile.id);
        setSaving(false);
        setMessage(error ? error.message : t('settings.profileSaved'));
    };

    const changePassword = async () => {
        if (securityForm.newPassword !== securityForm.confirmPassword) {
            setMessage(t('settings.passwordsNoMatch'));
            return;
        }
        if (securityForm.newPassword.length < 8) {
            setMessage(t('auth.passwordMin'));
            return;
        }
        setSaving(true);
        setMessage('');
        const { error } = await supabase.auth.updateUser({ password: securityForm.newPassword });
        setSaving(false);
        if (error) {
            setMessage(error.message);
        } else {
            setMessage(t('settings.passwordUpdated'));
            setSecurityForm({ newPassword: '', confirmPassword: '' });
        }
    };

    const changeLanguage = (lang: string) => {
        i18n.changeLanguage(lang);
        localStorage.setItem('lang', lang);
    };

    const tabs: { id: TabId; label: string; icon: typeof Building }[] = [
        { id: 'office', label: t('settings.office'), icon: Building },
        { id: 'profile', label: t('settings.profile'), icon: User },
        { id: 'security', label: t('settings.security'), icon: Shield },
    ];

    return (
        <div className="p-8 max-w-3xl">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-2xl font-bold text-[var(--navy)] mb-1">{t('settings.title')}</h1>
                <p className="text-sm text-gray-500">{t('settings.subtitle')}</p>
            </motion.div>

            <div className="flex gap-1 border-b mt-6 mb-6">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id); setMessage(''); }}
                            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <Icon size={16} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {message && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`text-sm p-3 rounded-lg border mb-6 ${message.includes('success') || message.includes('neza') || message.includes('succès') ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'}`}
                >
                    {message}
                </motion.div>
            )}

            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl border shadow-sm p-6"
            >
                {activeTab === 'office' && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-900 mb-4">{t('settings.officeProfile')}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <SettingsField label={t('auth.officeName')} value={officeForm.office_name} onChange={(v) => setOfficeForm({ ...officeForm, office_name: v })} />
                            <SettingsField label={t('settings.notaryName')} value={officeForm.notary_name} onChange={(v) => setOfficeForm({ ...officeForm, notary_name: v })} />
                            <SettingsField label={t('auth.licenseNumber')} value={officeForm.license_number} onChange={() => {}} disabled />
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.notaryType')}</label>
                                <select
                                    className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={officeForm.type}
                                    onChange={(e) => setOfficeForm({ ...officeForm, type: e.target.value as 'public' | 'private' })}
                                >
                                    <option value="public">{t('auth.public')}</option>
                                    <option value="private">{t('auth.private')}</option>
                                </select>
                            </div>
                        </div>

                        <h4 className="text-xs font-bold uppercase text-gray-400 tracking-widest mt-6 mb-3">{t('settings.location')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('settings.province')}</label>
                                <select
                                    className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={officeForm.province}
                                    onChange={(e) => setOfficeForm({ ...officeForm, province: e.target.value, district: '' })}
                                >
                                    <option value="">{t('settings.selectProvince')}</option>
                                    {RWANDA_PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t('settings.district')}</label>
                                <select
                                    className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={officeForm.district}
                                    onChange={(e) => setOfficeForm({ ...officeForm, district: e.target.value })}
                                    disabled={!officeForm.province}
                                >
                                    <option value="">{t('settings.selectDistrict')}</option>
                                    {(DISTRICTS[officeForm.province] ?? []).map((d) => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <SettingsField label={t('settings.streetAddress')} value={officeForm.office_address} onChange={(v) => setOfficeForm({ ...officeForm, office_address: v })} placeholder="e.g., KG 123 St, Kimihurura" />
                            </div>
                        </div>

                        <h4 className="text-xs font-bold uppercase text-gray-400 tracking-widest mt-6 mb-3">{t('settings.contact')}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <SettingsField label={t('auth.phone')} value={officeForm.phone} onChange={(v) => setOfficeForm({ ...officeForm, phone: v })} placeholder="+250 7XX XXX XXX" />
                            <SettingsField label={t('auth.email')} value={officeForm.email} onChange={(v) => setOfficeForm({ ...officeForm, email: v })} type="email" />
                        </div>

                        <div className="pt-4">
                            <motion.button
                                onClick={saveOffice}
                                disabled={saving}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="inline-flex items-center gap-2 bg-[var(--blue)] text-white py-2.5 px-5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-600/20 transition-colors"
                            >
                                <Save size={16} /> {saving ? t('settings.saving') : t('settings.saveOffice')}
                            </motion.button>
                        </div>
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-900 mb-4">{t('settings.yourProfile')}</h3>
                        <SettingsField label={t('auth.fullName')} value={profileForm.full_name} onChange={(v) => setProfileForm({ ...profileForm, full_name: v })} />
                        <SettingsField label={t('auth.phone')} value={profileForm.phone} onChange={(v) => setProfileForm({ ...profileForm, phone: v })} placeholder="+250 7XX XXX XXX" />
                        <SettingsField label={t('settings.role')} value={profile?.role ?? 'notary'} onChange={() => {}} disabled />

                        {/* Language Switcher */}
                        <div className="pt-4 border-t mt-6">
                            <div className="flex items-center gap-2 mb-3">
                                <Globe size={16} className="text-gray-500" />
                                <h4 className="text-sm font-bold text-gray-900">{t('settings.language')}</h4>
                            </div>
                            <p className="text-xs text-gray-500 mb-3">{t('settings.languageSubtitle')}</p>
                            <div className="flex gap-2">
                                {LANGUAGES.map((lang) => (
                                    <button
                                        key={lang.code}
                                        onClick={() => changeLanguage(lang.code)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                                            i18n.language === lang.code
                                                ? 'bg-blue-50 border-blue-300 text-blue-700'
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        {lang.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4">
                            <motion.button
                                onClick={saveProfile}
                                disabled={saving}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="inline-flex items-center gap-2 bg-[var(--blue)] text-white py-2.5 px-5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-600/20 transition-colors"
                            >
                                <Save size={16} /> {saving ? t('settings.saving') : t('settings.saveProfile')}
                            </motion.button>
                        </div>
                    </div>
                )}

                {activeTab === 'security' && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-900 mb-4">{t('settings.changePassword')}</h3>
                        <SettingsField label={t('settings.newPassword')} type="password" value={securityForm.newPassword} onChange={(v) => setSecurityForm({ ...securityForm, newPassword: v })} placeholder="Min. 8 characters" />
                        <SettingsField label={t('settings.confirmNewPassword')} type="password" value={securityForm.confirmPassword} onChange={(v) => setSecurityForm({ ...securityForm, confirmPassword: v })} />

                        <div className="pt-4">
                            <motion.button
                                onClick={changePassword}
                                disabled={saving || !securityForm.newPassword}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="inline-flex items-center gap-2 bg-[var(--blue)] text-white py-2.5 px-5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-600/20 transition-colors"
                            >
                                <Shield size={16} /> {saving ? t('settings.updating') : t('settings.updatePassword')}
                            </motion.button>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
}

function SettingsField({
    label, value, onChange, type = 'text', disabled = false, placeholder = '',
}: {
    label: string; value: string; onChange: (v: string) => void; type?: string; disabled?: boolean; placeholder?: string;
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input
                type={type}
                disabled={disabled}
                placeholder={placeholder}
                className="w-full border rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-shadow disabled:bg-gray-50 disabled:text-gray-500"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
