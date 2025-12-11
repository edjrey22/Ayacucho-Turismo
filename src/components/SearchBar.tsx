'use client';

import { Search } from 'lucide-react';

type Category = 'Todos' | 'Naturaleza' | 'Historia' | 'Gastronomía';

interface SearchBarProps {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    category: Category;
    setCategory: (category: Category) => void;
}

export default function SearchBar({ searchTerm, setSearchTerm, category, setCategory }: SearchBarProps) {
    const categories: Category[] = ['Todos', 'Naturaleza', 'Historia', 'Gastronomía'];

    return (
        <div className="max-w-4xl mx-auto -mt-8 relative z-30 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-4 flex flex-col md:flex-row gap-4 items-center border border-stone-100">

                {/* Search Input */}
                <div className="relative flex-1 w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-stone-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-3 border border-stone-200 rounded-xl leading-5 bg-stone-50 placeholder-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-red-800 transition-all"
                        placeholder="Buscar lugares o restaurantes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* Filter Tabs/Pills */}
                <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${category === cat
                                    ? 'bg-red-800 text-white shadow-md transform scale-105'
                                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-800'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
