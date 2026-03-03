import { motion } from 'framer-motion';
import { FileText, Car, Map, Briefcase, Stamp, Plane, Download, Plus, Search, Filter } from 'lucide-react';
import { useState } from 'react';

const CATEGORIES = ['All', 'Property', 'Business', 'Personal', 'International'];

const TEMPLATES = [
    { id: 1, category: 'Property', icon: Map, color: 'text-green-600', bg: 'bg-green-50', title: 'Land Sale Agreement', desc: 'Standard contract for the sale and transfer of land or real estate titles in Rwanda.', price: 'RWF 2,000' },
    { id: 2, category: 'Property', icon: Car, color: 'text-blue-600', bg: 'bg-blue-50', title: 'Vehicle Sale Agreement', desc: 'Motor vehicle transfer agreement between private parties (TIN required).', price: 'RWF 2,000' },
    { id: 3, category: 'Personal', icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50', title: 'Special Power of Attorney', desc: 'Special Power of Attorney authorizing a representative to act on your behalf.', price: 'RWF 3,000' },
    { id: 4, category: 'Business', icon: Briefcase, color: 'text-amber-600', bg: 'bg-amber-50', title: 'Articles of Association', desc: 'Articles of Association for registering a cooperative, NGO, or private company at RDB.', price: 'RWF 5,000' },
    { id: 5, category: 'International', icon: Stamp, color: 'text-purple-600', bg: 'bg-purple-50', title: 'E-Apostille Request', desc: 'Irembo-integrated Digital Apostille application for legalizing public documents abroad.', price: 'Free', isNew: true },
    { id: 6, category: 'Personal', icon: Plane, color: 'text-rose-600', bg: 'bg-rose-50', title: 'Child Travel Consent', desc: 'Authorization from a parent/guardian for a minor traveling outside Rwanda.', price: 'RWF 1,500' },
];

const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } }
};

export function TemplateList() {
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTemplates = TEMPLATES.filter(template => {
        const matchesCategory = activeCategory === 'All' || template.category === activeCategory;
        const matchesSearch = template.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            template.desc.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            {/* Header Section */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Template Library</h1>
                        <p className="text-gray-500 mt-2 text-base">Standardized Rwandan notarial documents configured for Irembo integrations.</p>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-2 bg-[var(--blue)] text-white px-5 py-2.5 rounded-xl font-semibold shadow-md shadow-blue-500/20 hover:shadow-blue-500/40 transition-all"
                    >
                        <Plus size={18} /> Upload Template
                    </motion.button>
                </div>
            </motion.div>

            {/* Filters & Search */}
            <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
            >
                {/* Custom Category Pills */}
                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
                    {CATEGORIES.map(category => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${activeCategory === category
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : 'bg-transparent text-gray-500 hover:bg-gray-50 border border-transparent'
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-80 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block pl-10 p-2.5 transition-all outline-none"
                    />
                    <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600" size={16} />
                </div>
            </motion.div>

            {/* Templates Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
                {filteredTemplates.map((template) => {
                    const Icon = template.icon;
                    return (
                        <motion.div
                            key={template.id}
                            variants={itemVariants}
                            className="group bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col h-full"
                        >
                            {/* NEW Badge */}
                            {template.isNew && (
                                <div className="absolute top-4 right-4 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm z-10">
                                    Irembo Sync
                                </div>
                            )}

                            <div className="flex items-start gap-4 mb-4 relative z-10">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${template.bg} ${template.color} group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon size={24} />
                                </div>
                                <div className="flex-1 pt-1 pr-6">
                                    <h3 className="font-bold text-gray-900 text-base leading-tight group-hover:text-[var(--blue)] transition-colors line-clamp-2">
                                        {template.title}
                                    </h3>
                                </div>
                            </div>

                            <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-1 relative z-10">
                                {template.desc}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-gray-50 mt-auto relative z-10">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Fee: <span className="text-gray-900 ml-1">{template.price}</span></span>
                                <button className="text-[var(--blue)] hover:text-blue-800 p-2 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors" title="Download Template">
                                    <Download size={18} />
                                </button>
                            </div>

                            {/* Decorative background blur on hover */}
                            <div className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full ${template.bg} opacity-0 group-hover:opacity-50 blur-3xl transition-opacity duration-500 -z-0`}></div>
                        </motion.div>
                    );
                })}

                {filteredTemplates.length === 0 && (
                    <div className="col-span-full py-16 text-center">
                        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FileText size={24} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No templates found</h3>
                        <p className="text-gray-500 text-sm mt-1">Try adjusting your search or filters.</p>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
