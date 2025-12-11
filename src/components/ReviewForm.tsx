'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Star, Send } from 'lucide-react';
import { useAuth } from './AuthProvider';

export default function ReviewForm({ restaurantId, placeId }: { restaurantId?: string; placeId?: string }) {
    const { user, openLoginModal } = useAuth();
    const router = useRouter();
    const [userName, setUserName] = useState('');
    const [comment, setComment] = useState('');
    const [rating, setRating] = useState(5);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleInteraction = (e: React.FocusEvent | React.MouseEvent) => {
        if (!user) {
            e.preventDefault();
            // Try to blur the element if it's an input to prevent writing
            if (e.target instanceof HTMLElement) {
                e.target.blur();
            }
            openLoginModal();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) {
            openLoginModal();
            return;
        }

        if (!restaurantId && !placeId) {
            console.error("No target ID provided");
            return;
        }

        setIsSubmitting(true);

        try {
            const { error } = await supabase.from('reviews').insert({
                restaurant_id: restaurantId || null,
                place_id: placeId || null,
                user_name: userName || user.email?.split('@')[0] || 'Anónimo',
                comment,
                rating,
                user_id: user.id
            });

            if (error) throw error;

            // Reset form
            setUserName('');
            setComment('');
            setRating(5);

            // Refresh the page
            router.refresh();
        } catch (error) {
            console.error('Error submitting review:', error);
            alert('Error al enviar la reseña.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-stone-100 p-6 rounded-xl border border-stone-200 mt-8 relative">
            {!user && (
                <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px] rounded-xl transition-opacity hover:bg-white/30"
                    onClick={() => openLoginModal()}
                    role="button"
                    tabIndex={0}
                >
                    <span className="bg-red-800 text-white px-4 py-2 rounded-full font-bold shadow-lg transform hover:scale-105 transition-transform cursor-pointer pointer-events-none">
                        Inicia sesión para opinar
                    </span>
                </div>
            )}

            <h3 className="text-lg font-bold text-stone-800 mb-4">
                {user ? (
                    <>Deja tu reseña como <span className="text-red-800">{user.email}</span></>
                ) : (
                    "Deja tu reseña"
                )}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Nombre a mostrar</label>
                    <input
                        type="text"
                        required
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        onFocus={handleInteraction}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-800"
                        placeholder={user?.email?.split('@')[0] || "Tu nombre"}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Puntuación</label>
                    <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={(e) => {
                                    if (!user) {
                                        handleInteraction(e);
                                        return;
                                    }
                                    setRating(star);
                                }}
                                className="focus:outline-none transition-transform hover:scale-110"
                            >
                                <Star
                                    className={`h-6 w-6 ${star <= rating ? 'fill-yellow-500 text-yellow-500' : 'text-stone-300'}`}
                                />
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Comentario</label>
                    <textarea
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        onFocus={handleInteraction}
                        rows={3}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-800"
                        placeholder="¿Qué te pareció?"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    onClick={(e) => !user && handleInteraction(e)}
                    className="w-full bg-red-800 text-white py-2 px-4 rounded-md hover:bg-red-900 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {isSubmitting ? 'Enviando...' : <><Send className="h-4 w-4" /> Enviar Reseña</>}
                </button>
            </form>
        </div>
    );
}
