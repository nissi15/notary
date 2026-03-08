import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../lib/supabase';
import { formatRWF, formatDate } from '../../lib/formatters';
import { SERVICE_LABELS } from '../../components/cases/CaseStatusBadge';
import { CreditCard, Clock, Search, Download, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FeeRow {
    id: string;
    case_id: string;
    base_amount: number;
    premium_pct: number;
    total_amount: number;
    paid: boolean;
    paid_at: string | null;
    payment_method: string;
    payment_ref: string | null;
    created_at: string;
    cases: {
        reference: string;
        title: string;
        service_type: string;
        clients: { full_name: string } | null;
    } | null;
}

export function BillingOverview() {
    const { notary } = useAuthStore();
    const navigate = useNavigate();
    const [fees, setFees] = useState<FeeRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
    const [search, setSearch] = useState('');

    const fetchFees = useCallback(async () => {
        if (!notary) return;
        setLoading(true);
        const { data } = await supabase
            .from('fees')
            .select('*, cases!inner(reference, title, service_type, clients!cases_client_id_fkey(full_name))')
            .eq('notary_id', notary.id)
            .order('created_at', { ascending: false });

        setFees((data as any) ?? []);
        setLoading(false);
    }, [notary]);

    useEffect(() => { fetchFees(); }, [fetchFees]);

    const filtered = fees.filter((f) => {
        if (filter === 'paid' && !f.paid) return false;
        if (filter === 'unpaid' && f.paid) return false;
        if (search) {
            const q = search.toLowerCase();
            return (
                f.cases?.reference?.toLowerCase().includes(q) ||
                f.cases?.title?.toLowerCase().includes(q) ||
                f.cases?.clients?.full_name?.toLowerCase().includes(q) ||
                f.payment_ref?.toLowerCase().includes(q)
            );
        }
        return true;
    });

    const totalRevenue = fees.reduce((s, f) => s + (f.total_amount ?? 0), 0);
    const totalCollected = fees.filter((f) => f.paid).reduce((s, f) => s + (f.total_amount ?? 0), 0);
    const totalOutstanding = totalRevenue - totalCollected;
    const mobileMoneyTotal = fees.filter((f) => f.paid && f.payment_method === 'mobile_money').reduce((s, f) => s + (f.total_amount ?? 0), 0);

    const exportCSV = () => {
        if (!filtered.length) return;
        // Sanitize cell value to prevent CSV injection (formulas starting with =, +, -, @, tab, CR)
        const sanitizeCSV = (val: string) => {
            const escaped = val.replace(/"/g, '""');
            if (/^[=+\-@\t\r]/.test(escaped)) {
                return `"'${escaped}"`;
            }
            return `"${escaped}"`;
        };
        const headers = ['Reference', 'Client', 'Service', 'Amount (RWF)', 'Status', 'Method', 'Payment Ref', 'Date'];
        const rows = filtered.map((f) => [
            sanitizeCSV(f.cases?.reference ?? ''),
            sanitizeCSV(f.cases?.clients?.full_name ?? ''),
            sanitizeCSV(SERVICE_LABELS[f.cases?.service_type ?? ''] ?? f.cases?.service_type ?? ''),
            String(f.total_amount),
            f.paid ? 'Paid' : 'Unpaid',
            sanitizeCSV(f.payment_method?.replace('_', ' ') ?? ''),
            sanitizeCSV(f.payment_ref ?? ''),
            sanitizeCSV(formatDate(f.created_at)),
        ]);
        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `notare_billing_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const PAYMENT_ICONS: Record<string, string> = {
        cash: 'Cash',
        mobile_money: 'MTN MoMo / Airtel Money',
        bank_transfer: 'Bank Transfer',
        pending: 'Pending',
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                    <h1 className="text-2xl font-bold text-[var(--navy)] mb-1">Billing & Payments</h1>
                    <p className="text-sm text-gray-500">Track notarial fees and payment collection</p>
                </motion.div>
                <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={exportCSV}
                    disabled={filtered.length === 0}
                    className="inline-flex items-center gap-2 bg-white text-gray-700 border px-4 py-2.5 rounded-xl hover:bg-gray-50 text-sm font-semibold disabled:opacity-50 transition-all"
                >
                    <Download size={16} /> Export CSV
                </motion.button>
            </div>

            {/* KPI Cards */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8"
            >
                <KPICard icon={<CreditCard size={20} className="text-blue-600" />} label="Total Billed" value={formatRWF(totalRevenue)} bg="bg-blue-50" />
                <KPICard icon={<CheckCircle size={20} className="text-green-600" />} label="Collected" value={formatRWF(totalCollected)} bg="bg-green-50" />
                <KPICard icon={<Clock size={20} className="text-amber-600" />} label="Outstanding" value={formatRWF(totalOutstanding)} bg="bg-amber-50" />
                <KPICard icon={<Smartphone size={20} className="text-purple-600" />} label="Mobile Money" value={formatRWF(mobileMoneyTotal)} bg="bg-purple-50" />
            </motion.div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 mb-6 bg-white p-2 rounded-2xl border shadow-sm"
            >
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by reference, client, or payment ref..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-1 p-1 bg-gray-50 rounded-xl">
                    {(['all', 'paid', 'unpaid'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors capitalize ${filter === f ? 'bg-white shadow text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-24 text-gray-500 flex flex-col items-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' as const }}
                        className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full mb-4" />
                    Loading fees...
                </div>
            ) : filtered.length === 0 ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200"
                >
                    <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No fees found</h3>
                    <p className="text-gray-500 text-sm">Create cases to start tracking fees and payments.</p>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b bg-gray-50/50">
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Case</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Client</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Amount</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Status</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Method</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((f, i) => (
                                    <motion.tr
                                        key={f.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                                        onClick={() => navigate(`/cases/${f.case_id}`)}
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-bold text-gray-900">{f.cases?.reference}</p>
                                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{f.cases?.title}</p>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">{f.cases?.clients?.full_name ?? '—'}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">{formatRWF(f.total_amount)}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${f.paid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                                                {f.paid ? <CheckCircle size={12} /> : <Clock size={12} />}
                                                {f.paid ? 'Paid' : 'Unpaid'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {PAYMENT_ICONS[f.payment_method] ?? f.payment_method}
                                            {f.payment_ref && <span className="block text-xs text-gray-400 font-mono">{f.payment_ref}</span>}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{formatDate(f.paid_at ?? f.created_at)}</td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}
        </div>
    );
}

function KPICard({ icon, label, value, bg }: { icon: React.ReactNode; label: string; value: string; bg: string }) {
    return (
        <motion.div whileHover={{ y: -2 }} className="bg-white rounded-xl border shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
                <div className={`p-2 rounded-lg ${bg}`}>{icon}</div>
            </div>
            <h4 className="text-xl font-bold text-gray-900">{value}</h4>
        </motion.div>
    );
}

function CheckCircle({ size, className }: { size: number; className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    );
}
