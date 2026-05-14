import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';
import { STORAGE_BUCKET } from '../../lib/constants.js';
import ConfirmDeleteDialog from '../ui/ConfirmDeleteDialog.jsx';

export default function StorageImageGallery({ images, areaName, onChanged }) {
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const [viewing, setViewing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  if (!images || images.length === 0) return null;

  async function handleDelete() {
    if (!toDelete || !currentUser) return;
    setDeleting(true);
    try {
      // Extract path from public URL
      const url = toDelete.image_url;
      const marker = `/${STORAGE_BUCKET}/`;
      const idx = url.indexOf(marker);
      if (idx !== -1) {
        const filePath = url.substring(idx + marker.length);
        await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);
      }
      const { error } = await supabase
        .from('storage_images')
        .delete()
        .eq('id', toDelete.id);
      if (error) throw error;

      await logActivity({
        userId: currentUser.id,
        actionType: 'image_deleted',
        entityType: 'storage_image',
        entityId: toDelete.id,
        description: `${currentUser.display_name} מחק/ה תמונה מאזור '${areaName}'`,
      });

      showToast('התמונה נמחקה');
      setToDelete(null);
      onChanged?.();
    } catch (err) {
      console.error(err);
      showToast('שגיאה במחיקה', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {images.map((img) => (
          <div key={img.id} className="relative aspect-square group">
            <button
              type="button"
              onClick={() => setViewing(img)}
              className="w-full h-full rounded-xl overflow-hidden bg-cream-100"
            >
              <img
                src={img.image_url}
                alt={img.caption || ''}
                className="w-full h-full object-cover"
              />
            </button>
            <button
              type="button"
              onClick={() => setToDelete(img)}
              className="absolute top-1 left-1 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-red-500 transition"
              aria-label="מחק תמונה"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {viewing && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setViewing(null)}
        >
          <button
            type="button"
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center"
            onClick={() => setViewing(null)}
            aria-label="סגור"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={viewing.image_url}
              alt={viewing.caption || ''}
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            {viewing.caption && (
              <p className="text-center text-white mt-3">{viewing.caption}</p>
            )}
          </div>
        </div>
      )}

      <ConfirmDeleteDialog
        open={!!toDelete}
        title="מחיקת תמונה"
        message="האם למחוק את התמונה?"
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
