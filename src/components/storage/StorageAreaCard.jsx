import { Link } from 'react-router-dom';
import { Box, MapPin, ChevronLeft } from 'lucide-react';

export default function StorageAreaCard({ area, itemCount, imageUrl }) {
  return (
    <Link to={`/storage/${area.id}`} className="card flex items-center gap-3 hover:bg-cream-100 transition">
      <div className="w-14 h-14 rounded-xl bg-sage-100 flex items-center justify-center overflow-hidden shrink-0">
        {imageUrl ? (
          <img src={imageUrl} alt={area.name} className="w-full h-full object-cover" />
        ) : (
          <Box className="w-6 h-6 text-sage-600" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-navy-500">{area.name}</div>
        {area.location && (
          <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3 h-3" />
            {area.location}
          </div>
        )}
        {typeof itemCount === 'number' && (
          <div className="text-xs text-sage-600 mt-1">{itemCount} פריטים</div>
        )}
      </div>
      <ChevronLeft className="w-5 h-5 text-gray-400 shrink-0" />
    </Link>
  );
}
