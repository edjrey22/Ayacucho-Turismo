
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MapPin, Utensils, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';


// Types
type Category = 'Todos' | 'Naturaleza' | 'Historia' | 'Gastronomía';

type Place = {
    id: string;
    name: string;
    description: string;
    image_url: string;
    is_hidden_gem: boolean;
    category?: string; // Added category
    lat?: number;
    lng?: number;
};

type Restaurant = {
    id: string;
    name: string;
    specialty: string;
    image_url: string;
    lat?: number;
    lng?: number;
};

import SearchBar from '@/components/SearchBar'; // Import the new component
import FavoriteButton from '@/components/FavoriteButton';
import dynamic from 'next/dynamic';
import NextImage from 'next/image';

const Map = dynamic(() => import('@/components/Map'), {
    ssr: false,
    loading: () => (
        <div className="h-[400px] w-full bg-stone-100 animate-pulse rounded-2xl flex items-center justify-center text-stone-400">
            Generando mapa de Ayacucho...
        </div>
    )
});

export default function Home() {
    const [originalPlaces, setOriginalPlaces] = useState<Place[]>([]);
    const [originalRestaurants, setOriginalRestaurants] = useState<Restaurant[]>([]);

    // Derived state for filtering
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState<Category>('Todos');

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                // Fetch ALL data for client-side filtering (removed limit for better filtering experience, or keep high limit)
                const placesData = await supabase.from('places').select('*');
                const restaurantsData = await supabase.from('restaurants').select('*');

                if (placesData.data) setOriginalPlaces(placesData.data);
                if (restaurantsData.data) setOriginalRestaurants(restaurantsData.data);
            } catch (e) {
                console.error('Error fetching data', e);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // Filter Logic
    const filteredPlaces = originalPlaces.filter(place => {
        const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            place.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = category === 'Todos' || place.category === category;

        // Hide places if category is Gastronomy
        if (category === 'Gastronomía') return false;

        return matchesSearch && matchesCategory;
    });

    const filteredRestaurants = originalRestaurants.filter(restaurant => {
        const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            restaurant.specialty.toLowerCase().includes(searchTerm.toLowerCase());

        // Only show restaurants if category is Todos or Gastronomía
        const matchesCategory = category === 'Todos' || category === 'Gastronomía';

        return matchesSearch && matchesCategory;
    });

    // Combine for Map
    const mapLocations = [
        ...filteredPlaces.map(p => ({ ...p, type: 'place' as const, lat: p.lat || 0, lng: p.lng || 0 })),
        ...filteredRestaurants.map(r => ({ ...r, type: 'restaurant' as const, lat: r.lat || 0, lng: r.lng || 0 }))
    ].filter(l => l.lat !== 0 && l.lng !== 0);

    return (
        <main className="min-h-screen bg-stone-50 text-stone-900 font-sans">
            {/* Hero Header */}
            <header className="relative h-[500px] flex items-center justify-center overflow-hidden shadow-2xl">
                {/* Background Image */}
                <div
                    className="absolute inset-0 z-0 bg-stone-900"
                    style={{
                        backgroundImage: "url('https://i.pinimg.com/1200x/a0/f0/12/a0f0125c966f57a2b08fa6deddae7d02.jpg')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-black/50 z-10" />

                {/* Content */}
                <div className="relative z-20 text-center px-4 max-w-4xl mx-auto animate-in zoom-in duration-1000">
                    <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 font-serif tracking-wide drop-shadow-lg">
                        Ayacucho para el mundo
                    </h1>
                    <p className="text-lg md:text-xl text-stone-100 max-w-2xl mx-auto opacity-90 font-light leading-relaxed">
                        Descubre la ciudad de las 33 iglesias, la cuna de la libertad americana <br className="hidden md:block" /> y el sabor de nuestra tradición.
                    </p>
                </div>
            </header>

            {/* Search Bar - Floating */}
            <SearchBar
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                category={category}
                setCategory={setCategory}
            />

            <div className="max-w-6xl mx-auto px-4 py-12 space-y-16">

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="h-8 w-8 animate-spin text-red-800" />
                    </div>
                ) : (
                    <>
                        {/* Section: Lugares Turísticos */}
                        {filteredPlaces.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-3 bg-red-100 rounded-lg text-red-900">
                                        <MapPin className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-3xl font-bold text-stone-800 font-serif">Lugares Turísticos</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredPlaces.map((place) => (
                                        <Link key={place.id} href={`/lugares/${place.id}`} className="block group h-full">
                                            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-stone-100 h-full overflow-hidden flex flex-col">
                                                <div className="relative h-64 overflow-hidden">
                                                    <FavoriteButton placeId={place.id} />
                                                    <NextImage
                                                        unoptimized
                                                        src={place.image_url || 'https://via.placeholder.com/400x300'}
                                                        alt={place.name}
                                                        width={400}
                                                        height={300}
                                                        className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                    {place.is_hidden_gem && (
                                                        <span className="absolute top-4 left-4 bg-yellow-500/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                                            Joya Oculta
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-6 flex-1 flex flex-col">
                                                    <h3 className="text-2xl font-bold mb-3 text-stone-900 font-serifGroup">{place.name}</h3>
                                                    <p className="text-stone-600 mb-6 line-clamp-3 leading-relaxed flex-1">
                                                        {place.description}
                                                    </p>
                                                    <span className="text-red-800 font-semibold text-sm flex items-center gap-2 group-hover:gap-3 transition-all mt-auto">
                                                        Ver más <ArrowRight className="h-4 w-4" />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Section: Gastronomía */}
                        {filteredRestaurants.length > 0 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-3 bg-orange-100 rounded-lg text-orange-900">
                                        <Utensils className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-3xl font-bold text-stone-800 font-serif">Gastronomía</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredRestaurants.map((restaurant) => (
                                        <Link key={restaurant.id} href={`/restaurants/${restaurant.id}`} className="group block h-full">
                                            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-stone-100 flex flex-col h-full overflow-hidden">
                                                <div className="relative h-64 overflow-hidden">
                                                    <FavoriteButton restaurantId={restaurant.id} />
                                                    <NextImage
                                                        unoptimized
                                                        src={restaurant.image_url || 'https://via.placeholder.com/400x300'}
                                                        alt={restaurant.name}
                                                        width={400}
                                                        height={300}
                                                        className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-110"
                                                    />
                                                </div>
                                                <div className="p-6 flex-1 flex flex-col">
                                                    <h3 className="text-2xl font-bold mb-2 text-stone-900">{restaurant.name}</h3>
                                                    <p className="text-orange-800 font-medium text-sm mb-auto bg-orange-50 inline-block px-3 py-1 rounded-full self-start">
                                                        {restaurant.specialty}
                                                    </p>
                                                    <span className="mt-6 text-red-800 text-sm font-semibold flex items-center gap-2 group-hover:gap-3 transition-all">
                                                        Ver detalles y reseñas <ArrowRight className="h-4 w-4" />
                                                    </span>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Section: Map */}
                        {(filteredPlaces.length > 0 || filteredRestaurants.length > 0) && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="p-3 bg-blue-100 rounded-lg text-blue-900">
                                        <MapPin className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-3xl font-bold text-stone-800 font-serif">Explora el Mapa de Ayacucho</h2>
                                </div>
                                <Map locations={mapLocations} />
                            </section>
                        )}

                        {filteredPlaces.length === 0 && filteredRestaurants.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-stone-500 text-lg">No se encontraron resultados para tu búsqueda.</p>
                            </div>
                        )}
                    </>
                )}

            </div>

            <footer className="bg-stone-900 text-stone-400 py-8 text-center mt-12">
                <p>&copy; {new Date().getFullYear()} Ayacucho para el mundo. Hecho con ❤️ usando Next.js y Supabase.</p>
            </footer>
        </main>
    );
}
