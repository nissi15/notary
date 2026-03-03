import { motion } from 'framer-motion';

export function SettingsTabs() {
    return (
        <div className="p-8">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="text-2xl font-bold text-[var(--navy)] mb-1">Settings</h1>
                <p className="text-sm text-gray-500">Manage your office and account</p>
            </motion.div>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-center py-16 bg-white rounded-xl border mt-6"
            >
                <p className="text-lg text-gray-400">Settings coming soon</p>
                <p className="text-sm text-gray-300 mt-2">Office profile, team members, templates, account</p>
            </motion.div>
        </div>
    );
}
