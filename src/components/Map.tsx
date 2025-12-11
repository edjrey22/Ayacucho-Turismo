'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Link from 'next/link';

// Fix for default Leaflet icon not finding images
const icon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

type Location = {
    id: string;
    name: string;
    lat: number;
    lng: number;
    image_url: string;
    type: 'place' | 'restaurant';
};

interface MapProps {
    locations: Location[];
}

export default function Map({ locations }: MapProps) {
    // Ayacucho Center
    const position: [number, number] = [-13.1605, -74.2257];

    return (
        <div className="h-[400px] w-full rounded-2xl overflow-hidden shadow-xl border border-stone-200 z-0">
            <MapContainer
                center={position}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {locations.filter(l => l.lat && l.lng).map((location) => (
                    <Marker
                        key={`${location.type}-${location.id}`}
                        position={[location.lat, location.lng]}
                        icon={icon}
                    >
                        <Popup className="font-sans">
                            <div className="text-center">
                                <h3 className="font-bold text-stone-900 mb-2">{location.name}</h3>
                                <div className="w-full h-24 mb-2 relative overflow-hidden rounded-md">
                                    <img
                                        src={location.image_url || 'https://via.placeholder.com/150'}
                                        alt={location.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <Link
                                    href={`/${location.type === 'place' ? 'lugares' : 'restaurants'}/${location.id}`}
                                    className="text-red-800 text-sm font-semibold hover:underline"
                                >
                                    Ver más
                                </Link>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
