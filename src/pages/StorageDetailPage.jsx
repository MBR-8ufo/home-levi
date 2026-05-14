import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Edit2, MapPin, Box, Info } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ImageUploader from '../components/storage/ImageUploader.jsx';
import StorageImageGallery from '../components/storage/StorageImageGallery.jsx';
import StorageItemList from '../components/storage/StorageItemList.jsx';
import UserAvatar from '../components/auth/UserAvatar.jsx';
import { formatRelativeTime } from '../lib/utils.js';

export default function StorageDetailPage() {
  const { id } = useParams();
  const [area, setArea] = useState(null);
  const [images, setImages] = useState([]);
  const [items, setItems] = useState([]);
  const [allAreas, setAllAreas] = useState([]);
  const [updater, setUpdater] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [areaRes, imagesRes, itemsRes, allAreasRes] = await Promise.all([
      supabase.from('storage_areas').select('*').eq('id', id).maybeSingle(),
      supabase
        .from('storage_images')
        .select('*')
        .eq('storage_area_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('storage_items')
        .select('*')
        .eq('storage_area_id', id)
        .order('created_at', { ascending: false }),
      supabase.from('storage_areas').select('id, name').order('name'),
    ]);
    setArea(areaRes.data);
    setImages(imagesRes.data || []);
    setItems(itemsRes.data || []);
    setAllAreas(allAreasRes.data || []);

    if (areaRes.data?.updated_by) {
      const { data } = await supabase
        .from('household_users')
        .select('*')
        .eq('id', areaRes.data.updated_by)
        .maybeSingle();
      setUpdater(data);
    } else {
      setUpdater(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <>
        <Header title="טוען..." back />
        <LoadingState />
      </>
    );
  }

  if (!area) {
    return (
      <>
        <Header title="לא נמצא" back />
        <EmptyState title="אזור האחסון לא נמצא" />
      </>
    );
  }

  return (
    <>
      <Header
        title={area.name}
        back
        action={
          <Link
            to={`/storage/${area.id}/edit`}
            className="p-2 -ml-2 text-warm-500"
            aria-label="עריכה"
          >
            <Edit2 className="w-5 h-5" />
          </Link>
        }
      />

      <div className="p-4 space-y-5">
        <div className="card space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-sage-100 flex items-center justify-center shrink-0">
              <Box className="w-6 h-6 text-sage-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-navy-500">{area.name}</h2>
              {area.location && (
                <div className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {area.location}
                </div>
              )}
            </div>
          </div>

          {area.purpose && (
            <div className="pt-2 border-t border-cream-200">
              <div className="text-xs text-gray-400 mb-0.5 flex items-center gap-1">
                <Info className="w-3 h-3" />
                מטרת האזור
              </div>
              <p className="text-sm text-navy-500">{area.purpose}</p>
            </div>
          )}

          {area.description && (
            <div className="pt-2 border-t border-cream-200">
              <div className="text-xs text-gray-400 mb-0.5">תיאור</div>
              <p className="text-sm text-navy-500">{area.description}</p>
            </div>
          )}

          {area.notes && (
            <div className="pt-2 border-t border-cream-200">
              <div className="text-xs text-gray-400 mb-0.5">הערות</div>
              <p className="text-sm text-navy-500">{area.notes}</p>
            </div>
          )}

          {updater && (
            <div className="pt-2 border-t border-cream-200 flex items-center gap-2">
              <UserAvatar user={updater} size="sm" />
              <div className="text-xs text-gray-500">
                עודכן {formatRelativeTime(area.updated_at)} ע"י {updater.display_name}
              </div>
            </div>
          )}
        </div>

        <section>
          <h3 className="font-semibold text-navy-500 mb-2">תמונות</h3>
          <ImageUploader
            storageAreaId={area.id}
            areaName={area.name}
            onUploaded={load}
          />
          {images.length > 0 && (
            <div className="mt-3">
              <StorageImageGallery
                images={images}
                areaName={area.name}
                onChanged={load}
              />
            </div>
          )}
        </section>

        <section>
          <StorageItemList
            items={items}
            areaId={area.id}
            areaName={area.name}
            allAreas={allAreas}
            onChanged={load}
          />
        </section>
      </div>
    </>
  );
}
