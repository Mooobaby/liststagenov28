import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';

interface LocationMapProps {
  lat: number;
  lng: number;
}

export const LocationMap: React.FC<LocationMapProps> = ({ lat, lng }) => {
  const apiKey = process.env.API_KEY;
  // Use Google Maps Embed API
  // Note: This requires the Maps Embed API to be enabled for the API key.
  const mapUrl = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${lat},${lng}&zoom=15`;
  
  // Fallback link if embed fails or key is restricted
  const extUrl = `https://www.google.com/maps?q=${lat},${lng}`;

  return (
    <div className="w-full h-full bg-slate-100 relative group">
      <iframe
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        src={mapUrl}
        className="absolute inset-0 w-full h-full object-cover"
      ></iframe>
      
      <a 
        href={extUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="absolute top-2 right-2 bg-white/90 hover:bg-white text-slate-700 p-1.5 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
        title="Open in Google Maps"
      >
        <ExternalLink className="w-3 h-3" />
      </a>
      
      <div className="absolute bottom-2 left-2 bg-white/80 backdrop-blur-sm px-2 py-1 rounded text-[10px] font-mono text-slate-600 pointer-events-none">
        {lat.toFixed(4)}, {lng.toFixed(4)}
      </div>
    </div>
  );
};