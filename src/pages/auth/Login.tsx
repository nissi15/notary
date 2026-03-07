import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../stores/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { validateEmail } from '../../lib/validators';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { fetchSession } = useAuthStore();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Client-side validation
        const emailCheck = validateEmail(email);
        if (!emailCheck.valid) { setError(emailCheck.error!); return; }

        if (!password) { setError('Password is required.'); return; }

        setLoading(true);

        const { error: authError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });

        if (authError) {
            setError(authError.message);
            setLoading(false);
        } else {
            await fetchSession();
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="sm:mx-auto sm:w-full sm:max-w-md"
            >
                <h2 className="text-center text-4xl font-black tracking-tight text-[var(--navy)]">
                    NOTARE
                </h2>
                <p className="mt-2 text-center text-sm text-gray-500">
                    Sign in to your notary office
                </p>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
                className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
            >
                <div className="bg-white/80 backdrop-blur-sm py-8 px-4 shadow-xl shadow-blue-900/5 sm:rounded-2xl sm:px-10 border border-white/60">
                    <form className="space-y-5" onSubmit={handleLogin}>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                            >
                                {error}
                            </motion.div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                required
                                className="block w-full rounded-lg border-gray-200 shadow-sm p-2.5 border text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                                placeholder="you@office.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <input
                                type="password"
                                required
                                className="block w-full rounded-lg border-gray-200 shadow-sm p-2.5 border text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex w-full justify-center rounded-lg bg-[var(--blue)] py-2.5 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 focus:outline-none disabled:opacity-50 transition-colors"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </motion.button>

                        <div className="text-sm text-center pt-2">
                            <Link to="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                                Create a Notary Account →
                            </Link>
                        </div>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
