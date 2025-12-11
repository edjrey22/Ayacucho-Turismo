'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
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
                router.push('/'); // Redirect to home
                router.refresh();
            }
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-stone-200">
                <h1 className="text-2xl font-bold text-center text-red-900 mb-6 font-serif">
                    {mode === 'signin' ? 'Iniciar Sesión' : 'Registrarse'}
                </h1>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm mt-2">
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
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-red-800 text-white py-2 rounded-md hover:bg-red-900 transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Procesando...' : (mode === 'signin' ? 'Entrar' : 'Crear Cuenta')}
                    </button>
                </form>

                <div className="mt-4 text-center text-sm text-stone-600">
                    {mode === 'signin' ? (
                        <p>¿No tienes cuenta? <button onClick={() => setMode('signup')} className="text-red-700 font-semibold hover:underline">Regístrate</button></p>
                    ) : (
                        <p>¿Ya tienes cuenta? <button onClick={() => setMode('signin')} className="text-red-700 font-semibold hover:underline">Inicia Sesión</button></p>
                    )}
                </div>
            </div>
        </div>
    );
}
