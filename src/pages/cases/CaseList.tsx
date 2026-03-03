import { useState, useMemo } from 'react';
import { useCases } from '../../hooks/useCases';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, FolderOpen, AlertCircle, ChevronRight, Briefcase, Download } from 'lucide-react';
import { formatDate } from '../../lib/formatters';
import { CaseStatusBadge, SERVICE_LABELS } from '../../components/cases/CaseStatusBadge';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

const row: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: (i: number) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' as const },
    }),
};

export function CaseList() {
    const { cases, loading } = useCases();
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterService, setFilterService] = useState<string>('all');
    const navigate = useNavigate();

    const filtered = useMemo(() => {
        return cases.filter((c: any) => {
            const matchesSearch =
                !search ||
                c.reference?.toLowerCase().includes(search.toLowerCase()) ||
                c.title?.toLowerCase().includes(search.toLowerCase()) ||
                c.clients?.full_name?.toLowerCase().includes(search.toLowerCase());
            const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
            const matchesService = filterService === 'all' || c.service_type === filterService;
            return matchesSearch && matchesStatus && matchesService;
        });
    }, [cases, search, filterStatus, filterService]);

    const isOverdue = (dueDate: string | null) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    const exportToCSV = () => {
        if (!filtered.length) return;
        const headers = ['Case Reference', 'Title', 'Client Name', 'Service Type', 'Status', 'Due Date', 'Created At'];
        const rows = filtered.map((c: any) => [
            c.reference || '',
            `"${c.title?.replace(/"/g, '""') || ''}"`,
            `"${c.clients?.full_name?.replace(/"/g, '""') || ''}"`,
            SERVICE_LABELS[c.service_type] || c.service_type,
            c.status,
            c.due_date ? formatDate(c.due_date) : '',
            formatDate(c.created_at)
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Notary_Journal_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Case Registry</h1>
                    <p className="text-sm text-gray-500">Manage {cases.length} active and archived cases in your practice.</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }} className="flex flex-col sm:flex-row gap-2">
                    <button
                        onClick={exportToCSV}
                        className="inline-flex items-center gap-2 bg-white text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-all text-sm font-semibold whitespace-nowrap"
                        disabled={filtered.length === 0}
                    >
                        <Download size={18} /> Export Journal
                    </button>
                    <Link
                        to="/cases/new"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all text-sm font-semibold whitespace-nowrap"
                    >
                        <Plus size={18} /> Add New Case
                    </Link>
                </motion.div>
            </div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col lg:flex-row gap-4 mb-8 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm"
            >
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by reference, title or client..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-4">
                    <select
                        className="bg-gray-50 hover:bg-gray-100/50 border-0 py-2.5 px-4 rounded-xl text-sm text-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none min-w-[150px]"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
                    >
                        <option value="all">All Statuses</option>
                        <option value="new">New</option>
                        <option value="documents_pending">Documents Pending</option>
                        <option value="under_review">Under Review</option>
                        <option value="ready_to_sign">Ready to Sign</option>
                        <option value="signed">Signed</option>
                        <option value="archived">Archived</option>
                    </select>
                    <select
                        className="bg-gray-50 hover:bg-gray-100/50 border-0 py-2.5 px-4 rounded-xl text-sm text-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none min-w-[200px]"
                        value={filterService}
                        onChange={(e) => setFilterService(e.target.value)}
                        style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
                    >
                        <option value="all">All Services</option>
                        {Object.entries(SERVICE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
            </motion.div>

            {/* Table */}
            {loading ? (
                <div className="text-center py-24 text-gray-500 flex flex-col items-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full mb-4 shadow-sm" />
                    Fetching records...
                </div>
            ) : filtered.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200"
                >
                    <div className="w-20 h-20 bg-blue-50 text-blue-300 rounded-full flex items-center justify-center mx-auto mb-5">
                        <FolderOpen size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No cases found</h3>
                    <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                        {search ? "No cases match your current filters. Try relaxing your search criteria." : "You don't have any cases yet. Let's create your first one."}
                    </p>
                    <Link to="/cases/new">
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-blue-50 text-blue-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-100 transition-colors">
                            Create First Case
                        </motion.button>
                    </Link>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Case Details</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Client</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Service</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Status</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Due Date</th>
                                    <th className="text-right text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((c: any, i: number) => (
                                    <motion.tr
                                        key={c.id}
                                        custom={i}
                                        variants={row}
                                        initial="hidden"
                                        animate="show"
                                        className="group hover:bg-slate-50 cursor-pointer transition-colors duration-200"
                                        onClick={() => navigate(`/cases/${c.id}`)}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                                    <Briefcase size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{c.reference}</p>
                                                    <p className="text-xs text-gray-500 font-medium truncate max-w-[200px]">{c.title}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-gray-800">{c.clients?.full_name ?? '—'}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-50 border border-gray-200 text-gray-600">
                                                {SERVICE_LABELS[c.service_type] ?? c.service_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <CaseStatusBadge status={c.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            {c.due_date ? (
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${isOverdue(c.due_date) && c.status !== 'signed' && c.status !== 'archived' ? 'bg-red-50 text-red-700 border border-red-100' : 'text-gray-600 bg-gray-50 border border-transparent'}`}>
                                                    {isOverdue(c.due_date) && c.status !== 'signed' && c.status !== 'archived' && <AlertCircle size={14} className="text-red-500" />}
                                                    {formatDate(c.due_date)}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-gray-300 group-hover:text-blue-600 transition-colors bg-white group-hover:bg-blue-50 p-2 rounded-full border border-transparent group-hover:border-blue-100">
                                                <ChevronRight size={18} />
                                            </button>
                                        </td>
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
