import { useRef, useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';
import { STORAGE_BUCKET } from '../../lib/constants.js';

export default function ImageUploader({ storageAreaId, areaName, onUploaded }) {
  const fileRef = useRef(null);
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [pendingFile, setPendingFile] = useState(null);
  const [preview, setPreview] = useState(null);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('יש לבחור קובץ תמונה', 'error');
      return;
    }
    setPendingFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleUpload() {
    if (!pendingFile || !currentUser) return;
    setUploading(true);
    try {
      const ext = pendingFile.name.split('.').pop();
      const fileName = `${storageAreaId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, pendingFile, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);

      const { data, error } = await supabase
        .from('storage_images')
        .insert({
          storage_area_id: storageAreaId,
          image_url: publicUrl,
          caption: caption.trim() || null,
          uploaded_by: currentUser.id,
        })
        .select()
        .single();
      if (error) throw error;

      await logActivity({
        userId: currentUser.id,
        actionType: 'image_added',
        entityType: 'storage_image',
        entityId: data.id,
        description: `${currentUser.display_name} הוסיף/ה תמונה לאזור '${areaName}'`,
      });

      showToast('התמונה הועלתה');
      setPendingFile(null);
      setPreview(null);
      setCaption('');
      if (fileRef.current) fileRef.current.value = '';
      onUploaded?.();
    } catch (err) {
      console.error(err);
      showToast('שגיאה בהעלאת התמונה', 'error');
    } finally {
      setUploading(false);
    }
  }

  function cancelUpload() {
    setPendingFile(null);
    setPreview(null);
    setCaption('');
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <div className="space-y-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />

      {!pendingFile ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="btn btn-secondary w-full"
        >
          <Camera className="w-5 h-5" />
          הוסיפו תמונה
        </button>
      ) : (
        <div className="card space-y-3">
          {preview && (
            <img
              src={preview}
              alt="תצוגה מקדימה"
              className="w-full h-48 object-cover rounded-xl"
            />
          )}
          <div>
            <label htmlFor="caption">כיתוב לתמונה (אופציונלי)</label>
            <input
              id="caption"
              type="text"
              className="input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="לדוגמה: מבט מהצד"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={cancelUpload}
              className="btn btn-secondary flex-1"
              disabled={uploading}
            >
              ביטול
            </button>
            <button
              type="button"
              onClick={handleUpload}
              className="btn btn-primary flex-1"
              disabled={uploading}
            >
              <Upload className="w-5 h-5" />
              {uploading ? 'מעלה...' : 'העלאה'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
