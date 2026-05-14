import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Archive, Search } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import StorageAreaCard from '../components/storage/StorageAreaCard.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function StorageListPage() {
  const [areas, setAreas] = useState([]);
  const [counts, setCounts] = useState({});
  const [firstImages, setFirstImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const { data: areasData } = await supabase
        .from('storage_areas')
        .select('*')
        .order('name', { ascending: true });
      const areasList = areasData || [];
      setAreas(areasList);

      if (areasList.length > 0) {
        const ids = areasList.map((a) => a.id);
        // counts
        const { data: itemsData } = await supabase
          .from('storage_items')
          .select('storage_area_id')
          .in('storage_area_id', ids);
        const map = {};
        (itemsData || []).forEach((it) => {
          map[it.storage_area_id] = (map[it.storage_area_id] || 0) + 1;
        });
        setCounts(map);

        // first image per area
        const { data: imagesData } = await supabase
          .from('storage_images')
          .select('storage_area_id, image_url, created_at')
          .in('storage_area_id', ids)
          .order('created_at', { ascending: true });
        const imgMap = {};
        (imagesData || []).forEach((img) => {
          if (!imgMap[img.storage_area_id]) imgMap[img.storage_area_id] = img.image_url;
        });
        setFirstImages(imgMap);
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!search) return areas;
    const q = search.toLowerCase();
    return areas.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        (a.location || '').toLowerCase().includes(q) ||
        (a.purpose || '').toLowerCase().includes(q)
    );
  }, [areas, search]);

  return (
    <>
      <Header
        title="אזורי אחסון"
        action={
          <Link to="/storage/new" className="p-2 -ml-2 text-warm-500" aria-label="אזור חדש">
            <Plus className="w-6 h-6" />
          </Link>
        }
      />

      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} placeholder="חיפוש אזור..." />
          </div>
          <Link
            to="/storage/search"
            className="btn btn-secondary px-3"
            aria-label="חיפוש פריט"
          >
            <Search className="w-5 h-5" />
          </Link>
        </div>

        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Archive className="w-8 h-8 text-sage-500" />}
            title="אין אזורי אחסון"
            description="צרו אזור אחסון ראשון כדי להתחיל לארגן."
            action={
              <Link to="/storage/new" className="btn btn-primary">
                <Plus className="w-5 h-5" />
                אזור חדש
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((a) => (
              <StorageAreaCard
                key={a.id}
                area={a}
                itemCount={counts[a.id] || 0}
                imageUrl={firstImages[a.id]}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
