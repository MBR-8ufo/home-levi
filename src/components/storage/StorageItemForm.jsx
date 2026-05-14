import { useState } from 'react';
import { Save } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';

export default function StorageItemForm({ areaId, areaName, item, onDone, onCancel }) {
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const [name, setName] = useState(item?.name || '');
  const [quantity, setQuantity] = useState(item?.quantity || '');
  const [category, setCategory] = useState(item?.category || '');
  const [notes, setNotes] = useState(item?.notes || '');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !currentUser) return;
    setSaving(true);

    if (item) {
      const { error } = await supabase
        .from('storage_items')
        .update({
          name: name.trim(),
          quantity: quantity.trim() || null,
          category: category.trim() || null,
          notes: notes.trim() || null,
          updated_by: currentUser.id,
        })
        .eq('id', item.id);
      if (error) {
        showToast('שגיאה בשמירה', 'error');
        setSaving(false);
        return;
      }
      await logActivity({
        userId: currentUser.id,
        actionType: 'updated',
        entityType: 'storage_item',
        entityId: item.id,
        description: `${currentUser.display_name} עדכן/ה את הפריט '${name.trim()}'`,
      });
      showToast('הפריט עודכן');
    } else {
      const { data, error } = await supabase
        .from('storage_items')
        .insert({
          storage_area_id: areaId,
          name: name.trim(),
          quantity: quantity.trim() || null,
          category: category.trim() || null,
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
        entityType: 'storage_item',
        entityId: data.id,
        description: `${currentUser.display_name} הוסיף/ה את הפריט '${name.trim()}' ל-'${areaName}'`,
      });
      showToast('הפריט נוצר');
    }
    setSaving(false);
    onDone?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="itemName">שם הפריט *</label>
        <input
          id="itemName"
          type="text"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="quantity">כמות</label>
          <input
            id="quantity"
            type="text"
            className="input"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="cat">קטגוריה</label>
          <input
            id="cat"
            type="text"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
      </div>
      <div>
        <label htmlFor="itemNotes">הערות</label>
        <textarea
          id="itemNotes"
          className="input"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onCancel} className="btn btn-secondary flex-1">
          ביטול
        </button>
        <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
          <Save className="w-5 h-5" />
          {saving ? 'שומר...' : item ? 'עדכון' : 'הוספה'}
        </button>
      </div>
    </form>
  );
}
