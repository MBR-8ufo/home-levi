import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';
import ConfirmDeleteDialog from '../ui/ConfirmDeleteDialog.jsx';

export default function StorageAreaForm({ area }) {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { showToast } = useToast();

  const [name, setName] = useState(area?.name || '');
  const [location, setLocation] = useState(area?.location || '');
  const [purpose, setPurpose] = useState(area?.purpose || '');
  const [description, setDescription] = useState(area?.description || '');
  const [notes, setNotes] = useState(area?.notes || '');

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !currentUser) return;
    setSaving(true);

    if (area) {
      const { error } = await supabase
        .from('storage_areas')
        .update({
          name: name.trim(),
          location: location.trim() || null,
          purpose: purpose.trim() || null,
          description: description.trim() || null,
          notes: notes.trim() || null,
          updated_by: currentUser.id,
        })
        .eq('id', area.id);
      if (error) {
        showToast('שגיאה בשמירה', 'error');
        setSaving(false);
        return;
      }
      await logActivity({
        userId: currentUser.id,
        actionType: 'updated',
        entityType: 'storage_area',
        entityId: area.id,
        description: `${currentUser.display_name} עדכן/ה את אזור האחסון '${name.trim()}'`,
      });
      showToast('האזור עודכן');
      navigate(`/storage/${area.id}`);
    } else {
      const { data, error } = await supabase
        .from('storage_areas')
        .insert({
          name: name.trim(),
          location: location.trim() || null,
          purpose: purpose.trim() || null,
          description: description.trim() || null,
          notes: notes.trim() || null,
          created_by: currentUser.id,
          updated_by: currentUser.id,
        })
        .select()
        .single();
      if (error || !data) {
        showToast('שגיאה ביצירה', 'error');
        setSaving(false);
        return;
      }
      await logActivity({
        userId: currentUser.id,
        actionType: 'created',
        entityType: 'storage_area',
        entityId: data.id,
        description: `${currentUser.display_name} יצר/ה את אזור האחסון '${name.trim()}'`,
      });
      showToast('האזור נוצר');
      navigate(`/storage/${data.id}`);
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (!area || !currentUser) return;
    setDeleting(true);
    const { error } = await supabase.from('storage_areas').delete().eq('id', area.id);
    if (error) {
      showToast('שגיאה במחיקה', 'error');
      setDeleting(false);
      return;
    }
    await logActivity({
      userId: currentUser.id,
      actionType: 'deleted',
      entityType: 'storage_area',
      entityId: area.id,
      description: `${currentUser.display_name} מחק/ה את אזור האחסון '${area.name}'`,
    });
    showToast('האזור נמחק');
    navigate('/storage');
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card space-y-4">
          <div>
            <label htmlFor="name">שם האזור *</label>
            <input
              id="name"
              type="text"
              className="input"
              placeholder="לדוגמה: ארון מטבח"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="location">מיקום</label>
            <input
              id="location"
              type="text"
              className="input"
              placeholder="לדוגמה: מטבח"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="purpose">מטרה</label>
            <input
              id="purpose"
              type="text"
              className="input"
              placeholder="למה האזור משמש"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="description">תיאור</label>
            <textarea
              id="description"
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="notes">הערות</label>
            <textarea
              id="notes"
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2">
          {area && (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              className="btn btn-danger"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
            <Save className="w-5 h-5" />
            {saving ? 'שומר...' : area ? 'עדכון' : 'יצירה'}
          </button>
        </div>
      </form>

      <ConfirmDeleteDialog
        open={showConfirm}
        title="מחיקת אזור אחסון"
        message={`האם למחוק את "${area?.name}"? כל הפריטים והתמונות בו יימחקו גם.`}
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
        loading={deleting}
      />
    </>
  );
}
