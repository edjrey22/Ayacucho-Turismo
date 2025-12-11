'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthProvider';

interface FavoriteButtonProps {
    restaurantId?: string;
    placeId?: string;
}

export default function FavoriteButton({ restaurantId, placeId }: FavoriteButtonProps) {
    const { user, openLoginModal } = useAuth();
    const [isLiked, setIsLiked] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const checkStatus = async () => {
            try {
                const query = supabase
                    .from('favorites')
                    .select('id')
                    .eq('user_id', user.id);

                if (restaurantId) query.eq('restaurant_id', restaurantId);
                if (placeId) query.eq('place_id', placeId);

                const { data } = await query.single();
                if (data) setIsLiked(true);
            } catch {
                // Ignore error if row not found (it means not liked)
            } finally {
                setLoading(false);
            }
        };

        checkStatus();
    }, [user, restaurantId, placeId]);

    const handleToggle = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent link navigation from parent card
        e.stopPropagation();

        if (!user) {
            openLoginModal();
            return;
        }

        // Optimistic UI
        const previousState = isLiked;
        setIsLiked(!previousState);

        try {
            if (previousState) {
                // Convert DELETE to use matching criteria instead of ID for safety/simplicity in this context
                const query = supabase.from('favorites').delete().eq('user_id', user.id);
                if (restaurantId) query.eq('restaurant_id', restaurantId);
                if (placeId) query.eq('place_id', placeId);

                await query;
            } else {
                // INSERT
                await supabase.from('favorites').insert({
                    user_id: user.id,
                    restaurant_id: restaurantId || null,
                    place_id: placeId || null
                });
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
            setIsLiked(previousState); // Revert on error
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={loading}
            className="group/btn absolute top-3 right-3 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:shadow-md transition-all hover:scale-110 active:scale-95 disabled:opacity-50"
            aria-label={isLiked ? "Quitar de favoritos" : "Añadir a favoritos"}
        >
            <Heart
                className={`h-5 w-5 transition-colors ${isLiked
                    ? 'fill-red-600 text-red-600'
                    : 'text-stone-400 group-hover/btn:text-red-500'
                    }`}
            />
        </button>
    );
}
