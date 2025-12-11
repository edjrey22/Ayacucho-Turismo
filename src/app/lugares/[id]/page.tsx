
import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import NextImage from 'next/image';
import ReviewForm from '@/components/ReviewForm';
import ReviewList from '@/components/ReviewList';

export const revalidate = 0;

export default async function PlacePage({ params }: { params: { id: string } }) {
    // Fetch place details
    const { data: place, error: placeError } = await supabase
        .from('places')
        .select('*')
        .eq('id', params.id)
        .single();

    if (placeError || !place) {
        notFound();
    }

    // Fetch reviews
    const { data: reviews } = await supabase
        .from('reviews')
        .select('*')
        .eq('place_id', params.id)
        .order('created_at', { ascending: false });

    return (
        <main className="min-h-screen bg-stone-50 pb-12">
            {/* Hero Image */}
            <div className="relative h-64 md:h-96 w-full">
                <NextImage
                    unoptimized
                    src={place.image_url || 'https://via.placeholder.com/1200x600'}
                    alt={place.name}
                    width={1200}
                    height={600}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                    <div className="max-w-6xl mx-auto w-full px-4 pb-8">
                        <Link href="/" className="text-white/80 hover:text-white flex items-center gap-2 mb-4 transition-colors">
                            <ArrowLeft className="h-5 w-5" /> Volver al inicio
                        </Link>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{place.name}</h1>
                            {place.is_hidden_gem && (
                                <span className="bg-yellow-500 text-white text-sm font-bold px-3 py-1 rounded-full shadow-lg">
                                    Joya Oculta
                                </span>
                            )}
                        </div>
                        <p className="text-xl text-stone-200 mt-2 max-w-2xl">{place.description}</p>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Left Column: Reviews List */}
                <div className="md:col-span-2 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold text-stone-800 mb-6 flex items-center gap-2">
                            Reseñas y Opiniones
                        </h2>

                        <ReviewList reviews={reviews || []} />

                    </section>
                </div>

                {/* Right Column: Review Form */}
                <div>
                    <div className="sticky top-8">
                        <ReviewForm placeId={place.id} />
                    </div>
                </div>

            </div>
        </main>
    );
}
