import { Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { LayoutDashboard, FolderOpen, Users, FileText, CreditCard, BarChart2, Settings, LogOut, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const NAV_ITEMS = [
    { key: 'dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { key: 'cases', icon: FolderOpen, href: '/cases' },
    { key: 'clients', icon: Users, href: '/clients' },
    { key: 'templates', icon: FileText, href: '/templates' },
    { key: 'billing', icon: CreditCard, href: '/billing' },
    { key: 'reports', icon: BarChart2, href: '/reports' },
    { key: 'settings', icon: Settings, href: '/settings' },
];

export function AppShell() {
    const { t } = useTranslation();
    const { profile, logout } = useAuthStore();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-[#F9FAFB]">
            {/* Mobile hamburger */}
            <button
                className="lg:hidden fixed top-4 left-4 z-50 bg-[var(--navy)] text-white p-2 rounded-md shadow-lg"
                onClick={() => setMobileOpen(!mobileOpen)}
            >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar */}
            <AnimatePresence>
                {(mobileOpen || typeof window === 'undefined' || window.innerWidth >= 1024) && (
                    <motion.aside
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        className={cn(
                            "w-64 bg-white border-r border-[#E5E7EB] text-gray-800 flex flex-col flex-shrink-0 fixed lg:relative h-screen z-40 shadow-sm",
                            !mobileOpen && "hidden lg:flex"
                        )}
                    >
                        {/* Logo */}
                        <div className="p-6 border-b border-gray-100">
                            <motion.h1
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-2xl font-black tracking-wide text-[var(--navy)]"
                            >
                                {t('app.name')}
                            </motion.h1>
                            <p className="text-xs text-blue-600 mt-0.5 font-medium">{t('app.tagline')}</p>
                        </div>

                        {/* Nav Items */}
                        <nav className="flex-1 p-4 space-y-1">
                            {NAV_ITEMS.map((item, index) => {
                                const Icon = item.icon;
                                const isActive = location.pathname.startsWith(item.href);
                                return (
                                    <motion.div
                                        key={item.href}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.05 * index, duration: 0.3 }}
                                    >
                                        <Link
                                            to={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={cn(
                                                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group font-semibold",
                                                isActive
                                                    ? "bg-blue-50 text-[var(--blue)] shadow-[inset_2px_0_0_0_var(--blue)]"
                                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                            )}
                                        >
                                            <Icon size={20} className={cn("transition-transform duration-200", isActive ? "" : "group-hover:scale-110")} />
                                            <span className="text-sm">{t(`nav.${item.key}`)}</span>
                                            {isActive && (
                                                <motion.div
                                                    layoutId="activeIndicator"
                                                    className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--blue)]"
                                                />
                                            )}
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </nav>

                        {/* User Section */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="p-4 border-t border-gray-100 bg-gray-50/50"
                        >
                            <div className="flex items-center gap-3 mb-3 px-2">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 border border-blue-300 flex items-center justify-center text-[var(--navy)] text-sm font-bold shadow-sm">
                                    {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
                                </div>
                                <div className="flex-1 truncate">
                                    <p className="text-sm font-bold text-gray-900">{profile?.full_name ?? 'User'}</p>
                                    <p className="text-xs text-blue-600 font-medium capitalize">{profile?.role ?? 'notary'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => logout()}
                                className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 font-semibold w-full px-2 py-1.5 rounded-md hover:bg-red-50 transition-colors"
                            >
                                <LogOut size={16} /> {t('nav.signOut')}
                            </button>
                        </motion.div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                >
                    <Outlet />
                </motion.div>
            </main>
        </div>
    );
}
