import { useState, useMemo } from 'react';
import { useClients } from '../../hooks/useClients';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Users, Building, Globe, ChevronRight } from 'lucide-react';
import { formatDate } from '../../lib/formatters';
import { motion } from 'framer-motion';

const TYPE_LABELS: Record<string, string> = {
    individual: 'Individual',
    company: 'Company',
    foreigner: 'Foreigner',
};

const TYPE_ICONS: Record<string, any> = {
    individual: Users,
    company: Building,
    foreigner: Globe,
};

const TYPE_COLORS: Record<string, string> = {
    individual: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    company: 'bg-blue-100 text-blue-700 border-blue-200',
    foreigner: 'bg-purple-100 text-purple-700 border-purple-200',
};

import type { Variants } from 'framer-motion';

const row: Variants = {
    hidden: { opacity: 0, y: 10 },
    show: (i: number) => ({
        opacity: 1, y: 0,
        transition: { delay: i * 0.05, duration: 0.3, ease: 'easeOut' as const },
    }),
};

export function ClientList() {
    const { clients, loading } = useClients();
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const navigate = useNavigate();

    const filtered = useMemo(() => {
        return clients.filter((c) => {
            const matchesSearch =
                !search ||
                c.full_name.toLowerCase().includes(search.toLowerCase()) ||
                (c.national_id && c.national_id.includes(search));
            const matchesType = filterType === 'all' || c.client_type === filterType;
            return matchesSearch && matchesType;
        });
    }, [clients, search, filterType]);

    return (
        <div className="p-8 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                    <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Clients Directory</h1>
                    <p className="text-sm text-gray-500">Manage all your {clients.length} registered clients across the practice.</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                    <Link
                        to="/clients/new"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all text-sm font-semibold"
                    >
                        <Plus size={18} /> Add New Client
                    </Link>
                </motion.div>
            </div>

            {/* Search & Filter */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 mb-8 bg-white p-2 rounded-2xl border border-gray-100 shadow-sm"
            >
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, company, or ID number..."
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 hover:bg-gray-100/50 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="sm:w-48">
                    <select
                        className="w-full bg-gray-50 hover:bg-gray-100/50 border-0 py-2.5 px-4 rounded-xl text-sm text-gray-700 cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1em' }}
                    >
                        <option value="all">All Profiles</option>
                        <option value="individual">Individuals</option>
                        <option value="company">Companies</option>
                        <option value="foreigner">Foreigners</option>
                    </select>
                </div>
            </motion.div>

            {/* Table or Empty State */}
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
                        <Users size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No clients found</h3>
                    <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                        {search ? "No clients match your current search criteria. Try adjusting the filters." : "You haven't added any clients to your directory yet."}
                    </p>
                    <Link to="/clients/new">
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="bg-blue-50 text-blue-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-blue-100 transition-colors">
                            Create First Client
                        </motion.button>
                    </Link>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/50">
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Client Details</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Type</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">ID / Passport</th>
                                    <th className="text-left text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Contact</th>
                                    <th className="text-right text-xs font-bold uppercase text-gray-400 px-6 py-4 tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filtered.map((client, i) => {
                                    const TypeIcon = TYPE_ICONS[client.client_type] ?? Users;
                                    const badgeColor = TYPE_COLORS[client.client_type] ?? TYPE_COLORS.individual;

                                    return (
                                        <motion.tr
                                            key={client.id}
                                            custom={i}
                                            variants={row}
                                            initial="hidden"
                                            animate="show"
                                            onClick={() => navigate(`/clients/${client.id}`)}
                                            className="group hover:bg-slate-50 cursor-pointer transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-gray-600 font-bold border border-white shadow-sm group-hover:shadow transition-all">
                                                        {client.full_name[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors">{client.full_name}</p>
                                                        <p className="text-xs text-gray-400">Added {formatDate(client.created_at)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
                                                    <TypeIcon size={12} />
                                                    {TYPE_LABELS[client.client_type]}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600 font-mono bg-gray-50 px-2 py-1 rounded-md border border-gray-100">{client.national_id ?? 'Not provided'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm text-gray-600">{client.phone ?? '—'}</p>
                                                <p className="text-xs text-gray-400">{client.email ?? ''}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-gray-300 group-hover:text-blue-600 transition-colors bg-white group-hover:bg-blue-50 p-2 rounded-full border border-transparent group-hover:border-blue-100">
                                                    <ChevronRight size={18} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
