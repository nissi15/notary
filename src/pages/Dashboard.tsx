import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { Wallet, Briefcase, Clock, Plus, BarChart, ArrowRight, Activity, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const container: Variants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 },
    },
};

const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};


export function Dashboard() {
    const { t } = useTranslation();
    const { profile } = useAuthStore();

    // Greeting based on time
    const hour = new Date().getHours();
    const greeting = hour < 12 ? t('dashboard.goodMorning') : hour < 18 ? t('dashboard.goodAfternoon') : t('dashboard.goodEvening');

    return (
        <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
                <div>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold tracking-wide mb-3"
                    >
                        <Activity size={14} className="animate-pulse" />
                        {t('dashboard.systemOnline')}
                    </motion.div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                        {greeting}, <span className="text-[var(--blue)]">{profile?.full_name?.split(' ')[0] || 'Notary'}</span> 👋
                    </h1>
                    <p className="text-gray-500 mt-2 text-base">{t('dashboard.officeToday')}</p>
                </div>

                <div className="flex gap-3">
                    <Link to="/clients/new">
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-gray-700 font-semibold border border-gray-200 shadow-sm hover:bg-gray-50 hover:text-blue-600 transition-all"
                        >
                            <Users size={18} /> {t('dashboard.newClient')}
                        </motion.button>
                    </Link>
                    <Link to="/cases/new">
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all"
                        >
                            <Plus size={18} /> {t('dashboard.newCase')}
                        </motion.button>
                    </Link>
                </div>
            </motion.div>

            {/* Stats Overview */}
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
                {/* Revenue Card */}
                <motion.div variants={item} className="relative overflow-hidden group rounded-2xl bg-white border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Wallet size={80} />
                    </div>
                    <div className="flex items-center justify-between relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 mb-4 shadow-sm border border-green-100">
                            <Wallet size={24} />
                        </div>
                        <span className="text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">{t('dashboard.vsLastMonth')}</span>
                    </div>
                    <h3 className="text-gray-500 font-medium text-sm relative z-10">{t('dashboard.revenueThisMonth')}</h3>
                    <div className="mt-2 flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-bold text-gray-900">RWF 0</span>
                    </div>
                </motion.div>

                {/* Active Cases Card */}
                <motion.div variants={item} className="relative overflow-hidden group rounded-2xl bg-gradient-to-br from-[var(--navy)] to-slate-800 border border-slate-700 p-6 shadow-lg shadow-slate-900/20 hover:shadow-xl transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-10 text-white transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500">
                        <Briefcase size={80} />
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white mb-4 shadow-sm border border-white/10 relative z-10">
                        <Briefcase size={24} />
                    </div>
                    <h3 className="text-blue-200 font-medium text-sm relative z-10">{t('dashboard.activeCases')}</h3>
                    <div className="mt-2 flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-bold text-white">0</span>
                        <span className="text-sm font-medium text-blue-300">{t('dashboard.open')}</span>
                    </div>
                </motion.div>

                {/* Pending Fees Card */}
                <motion.div variants={item} className="relative overflow-hidden group rounded-2xl bg-white border border-gray-100 p-6 shadow-sm hover:shadow-xl transition-all duration-300">
                    <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform -translate-y-2 group-hover:translate-y-0 duration-500">
                        <Clock size={80} />
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mb-4 shadow-sm border border-amber-100 relative z-10">
                        <Clock size={24} />
                    </div>
                    <h3 className="text-gray-500 font-medium text-sm relative z-10">{t('dashboard.outstandingFees')}</h3>
                    <div className="mt-2 flex items-baseline gap-2 relative z-10">
                        <span className="text-3xl font-bold text-gray-900">RWF 0</span>
                    </div>
                </motion.div>
            </motion.div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                            <BarChart size={20} className="text-blue-600" /> {t('dashboard.recentCases')}
                        </h2>
                        <Link to="/cases" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 group">
                            {t('dashboard.viewAll')} <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    <div className="py-12 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <Briefcase size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">{t('dashboard.noCasesFound')}</h3>
                        <p className="text-gray-500 mt-1 max-w-sm text-sm">{t('dashboard.noCasesYet')}</p>
                        <Link to="/cases/new">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="mt-6 bg-blue-50 text-blue-600 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-100 transition-colors"
                            >
                                {t('dashboard.createFirstCase')}
                            </motion.button>
                        </Link>
                    </div>
                </motion.div>

                {/* Quick Actions / Activity Feed */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-6"
                >
                    <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl border border-blue-100 p-6">
                        <h3 className="font-bold text-indigo-900 mb-2">{t('dashboard.needDocument')}</h3>
                        <p className="text-sm text-indigo-700 mb-4 leading-relaxed">{t('dashboard.templatePromo')}</p>
                        <Link to="/templates">
                            <button className="w-full bg-white text-indigo-700 border border-indigo-200 px-4 py-2.5 rounded-xl font-semibold text-sm hover:shadow-md transition-all flex items-center justify-center gap-2">
                                {t('dashboard.browseTemplates')} <ArrowRight size={16} />
                            </button>
                        </Link>
                    </div>

                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full blur-3xl -mr-16 -mt-16"></div>
                        <h3 className="font-bold text-gray-900 mb-4 relative z-10">{t('dashboard.todaysSchedule')}</h3>
                        <div className="space-y-4 relative z-10">
                            <div className="text-center py-6">
                                <p className="text-sm text-gray-400">{t('dashboard.scheduleClear')}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
