import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Package, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function SearchItemsPage() {
  const [items, setItems] = useState([]);
  const [areas, setAreas] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const [itemsRes, areasRes] = await Promise.all([
        supabase.from('storage_items').select('*').order('name', { ascending: true }),
        supabase.from('storage_areas').select('id, name, location'),
      ]);
      setItems(itemsRes.data || []);
      const map = {};
      (areasRes.data || []).forEach((a) => {
        map[a.id] = a;
      });
      setAreas(map);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        (it.category || '').toLowerCase().includes(q) ||
        (it.notes || '').toLowerCase().includes(q)
    );
  }, [items, search]);

  return (
    <>
      <Header title="חיפוש פריט" back />
      <div className="p-4 space-y-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="חפשו פריט לפי שם, קטגוריה או הערות..."
        />

        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="w-8 h-8 text-warm-400" />}
            title={search ? 'לא נמצאו פריטים' : 'אין פריטים עדיין'}
            description={
              search
                ? 'נסו לחפש במילה אחרת.'
                : 'הוסיפו פריטים בתוך אזורי אחסון כדי שיופיעו כאן.'
            }
          />
        ) : (
          <>
            <p className="text-sm text-gray-500">{filtered.length} פריטים</p>
            <div className="space-y-2">
              {filtered.map((it) => {
                const area = areas[it.storage_area_id];
                return (
                  <Link
                    key={it.id}
                    to={`/storage/${it.storage_area_id}`}
                    className="card hover:bg-cream-100 transition block"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-sand-100 flex items-center justify-center shrink-0">
                        <Package className="w-5 h-5 text-sand-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-navy-500">{it.name}</div>
                        {area && (
                          <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {area.name}
                            {area.location ? ` • ${area.location}` : ''}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2 mt-1">
                          {it.quantity && (
                            <span className="badge bg-sand-100 text-navy-500">
                              כמות: {it.quantity}
                            </span>
                          )}
                          {it.category && (
                            <span className="badge bg-cream-100 text-navy-500">
                              {it.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
