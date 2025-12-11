'use client';

import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Star, Trash2 } from 'lucide-react';
import { useAuth } from './AuthProvider';

type Review = {
    id: string;
    user_name: string;
    rating: number;
    comment: string;
    created_at: string;
    user_id?: string;
};

export default function ReviewList({ reviews }: { reviews: Review[] }) {
    const { user } = useAuth();
    const router = useRouter();

    const handleDelete = async (id: string) => {
        if (!confirm('¿Estás seguro de que quieres eliminar tu reseña?')) return;

        try {
            const { error } = await supabase.from('reviews').delete().eq('id', id);
            if (error) throw error;
            router.refresh();
        } catch (e) {
            console.error(e);
            alert('Error al eliminar');
        }
    };

    return (
        <div className="space-y-4">
            {reviews && reviews.length > 0 ? (
                reviews.map((review) => (
                    <div key={review.id} className="bg-white p-4 rounded-lg shadow-sm border border-stone-100 relative group">
                        <div className="flex justify-between items-start mb-2">
                            <span className="font-bold text-stone-900">{review.user_name}</span>
                            <div className="flex text-yellow-500">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'text-stone-300'}`}
                                    />
                                ))}
                            </div>
                        </div>
                        <p className="text-stone-600">{review.comment}</p>
                        <span className="text-xs text-stone-400 mt-2 block">
                            {new Date(review.created_at).toLocaleDateString()}
                        </span>

                        {/* Show Delete button only if current user owns the review */}
                        {user && review.user_id === user.id && (
                            <button
                                onClick={() => handleDelete(review.id)}
                                className="absolute top-4 right-4 text-stone-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                title="Eliminar reseña"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                ))
            ) : (
                <p className="text-stone-500 italic">No hay reseñas todavía. ¡Sé el primero en opinar!</p>
            )}
        </div>
    );
}
