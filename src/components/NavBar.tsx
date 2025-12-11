'use client';

import Link from 'next/link';
import { useAuth } from './AuthProvider';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { LogOut, User } from 'lucide-react';

export default function NavBar() {
    const { user } = useAuth();
    const router = useRouter();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.refresh();
    };

    return (
        <nav className="bg-white border-b border-stone-200">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="font-bold text-xl text-red-900 font-serif">
                    Ayacucho Web
                </Link>

                <div className="flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-stone-600 hidden md:block">
                                {user.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-red-700 transition-colors"
                            >
                                <LogOut className="h-4 w-4" />
                                Salir
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 bg-red-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-900 transition-colors"
                        >
                            <User className="h-4 w-4" />
                            Ingresar
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
