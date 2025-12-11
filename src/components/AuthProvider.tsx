'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';
import LoginModal from './LoginModal';

type AuthContextType = {
    user: User | null;
    loading: boolean;
    openLoginModal: () => void;
    closeLoginModal: () => void;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    openLoginModal: () => { },
    closeLoginModal: () => { }
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    useEffect(() => {
        // Check active session
        const getSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user ?? null);
            setLoading(false);
        };
        getSession();

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
            if (session?.user) {
                setIsLoginModalOpen(false); // Close modal on successful login
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const openLoginModal = () => setIsLoginModalOpen(true);
    const closeLoginModal = () => setIsLoginModalOpen(false);

    return (
        <AuthContext.Provider value={{ user, loading, openLoginModal, closeLoginModal }}>
            {children}
            <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
