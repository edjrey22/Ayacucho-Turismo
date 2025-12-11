'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

export default function LoginModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const router = useRouter();
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: email.split('@')[0], // Default name
                        }
                    }
                });
                if (error) throw error;
                alert('Registro exitoso. ¡Ahora puedes iniciar sesión!');
                setMode('signin');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                onClose();
                router.refresh();
            }
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-sm w-full relative overflow-hidden animate-in fade-in zoom-in duration-200">

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="p-8">
                    <h2 className="text-2xl font-bold text-center text-red-900 mb-6 font-serif">
                        {mode === 'signin' ? 'Bienvenido de nuevo' : 'Únete a la comunidad'}
                    </h2>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleAuth} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-md focus:ring-red-500 focus:border-red-500"
                                placeholder="tu@email.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700">Contraseña</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-md focus:ring-red-500 focus:border-red-500"
                                placeholder="******"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-red-800 text-white py-2.5 rounded-md hover:bg-red-900 transition-colors disabled:opacity-50 font-medium"
                        >
                            {loading ? 'Procesando...' : (mode === 'signin' ? 'Ingresar' : 'Registrarse')}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-stone-600">
                        {mode === 'signin' ? (
                            <p>¿Primera vez aquí? <button onClick={() => setMode('signup')} className="text-red-700 font-semibold hover:underline">Crear cuenta</button></p>
                        ) : (
                            <p>¿Ya tienes cuenta? <button onClick={() => setMode('signin')} className="text-red-700 font-semibold hover:underline">Iniciar Sesión</button></p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
