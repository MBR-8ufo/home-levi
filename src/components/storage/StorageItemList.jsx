import { useState } from 'react';
import { Plus, Edit2, ArrowRightLeft, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';
import EmptyState from '../ui/EmptyState.jsx';
import StorageItemForm from './StorageItemForm.jsx';
import ConfirmDeleteDialog from '../ui/ConfirmDeleteDialog.jsx';

export default function StorageItemList({ items, areaId, areaName, allAreas, onChanged }) {
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [moving, setMoving] = useState(null);
  const [moveTargetId, setMoveTargetId] = useState('');
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!toDelete || !currentUser) return;
    setDeleting(true);
    const { error } = await supabase.from('storage_items').delete().eq('id', toDelete.id);
    if (error) {
      showToast('שגיאה במחיקה', 'error');
      setDeleting(false);
      return;
    }
    await logActivity({
      userId: currentUser.id,
      actionType: 'deleted',
      entityType: 'storage_item',
      entityId: toDelete.id,
      description: `${currentUser.display_name} מחק/ה את הפריט '${toDelete.name}'`,
    });
    showToast('הפריט נמחק');
    setToDelete(null);
    setDeleting(false);
    onChanged?.();
  }

  async function handleMove() {
    if (!moving || !moveTargetId || !currentUser) return;
    const target = allAreas.find((a) => a.id === moveTargetId);
    if (!target) return;
    const { error } = await supabase
      .from('storage_items')
      .update({ storage_area_id: moveTargetId, updated_by: currentUser.id })
      .eq('id', moving.id);
    if (error) {
      showToast('שגיאה בהעברה', 'error');
      return;
    }
    await logActivity({
      userId: currentUser.id,
      actionType: 'moved',
      entityType: 'storage_item',
      entityId: moving.id,
      description: `${currentUser.display_name} העביר/ה '${moving.name}' מ-'${areaName}' ל-'${target.name}'`,
    });
    showToast('הפריט הועבר');
    setMoving(null);
    setMoveTargetId('');
    onChanged?.();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-navy-500">פריטים ({items.length})</h3>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="text-sm text-warm-500 font-medium flex items-center gap-1"
        >
          <Plus className="w-4 h-4" />
          הוסף פריט
        </button>
      </div>

      {showAdd && (
        <div className="card">
          <StorageItemForm
            areaId={areaId}
            areaName={areaName}
            onDone={() => {
              setShowAdd(false);
              onChanged?.();
            }}
            onCancel={() => setShowAdd(false)}
          />
        </div>
      )}

      {editing && (
        <div className="card">
          <StorageItemForm
            areaId={areaId}
            areaName={areaName}
            item={editing}
            onDone={() => {
              setEditing(null);
              onChanged?.();
            }}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {items.length === 0 && !showAdd ? (
        <EmptyState
          title="אין פריטים באזור הזה"
          description="לחצו 'הוסף פריט' כדי להתחיל."
        />
      ) : (
        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="card flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-navy-500">{it.name}</div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {it.quantity && (
                    <span className="badge bg-sand-100 text-navy-500">
                      כמות: {it.quantity}
                    </span>
                  )}
                  {it.category && (
                    <span className="badge bg-cream-100 text-navy-500">{it.category}</span>
                  )}
                </div>
                {it.notes && <p className="text-sm text-gray-500 mt-1">{it.notes}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(it)}
                  className="p-2 text-navy-500 hover:bg-cream-100 rounded-lg"
                  aria-label="ערוך"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMoving(it)}
                  className="p-2 text-sage-600 hover:bg-sage-50 rounded-lg"
                  aria-label="העברה"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(it)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  aria-label="מחיקה"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={!!toDelete}
        title="מחיקת פריט"
        message={`האם למחוק את "${toDelete?.name}"?`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />

      {moving && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-card max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-navy-500">העברת פריט</h3>
              <button
                type="button"
                onClick={() => setMoving(null)}
                className="text-gray-400 hover:text-navy-500"
                aria-label="סגור"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              העברת <span className="font-semibold">{moving.name}</span> לאזור אחר:
            </p>
            <select
              className="input"
              value={moveTargetId}
              onChange={(e) => setMoveTargetId(e.target.value)}
            >
              <option value="">בחרו אזור...</option>
              {allAreas
                .filter((a) => a.id !== areaId)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMoving(null)}
                className="btn btn-secondary flex-1"
              >
                ביטול
              </button>
              <button
                type="button"
                onClick={handleMove}
                className="btn btn-primary flex-1"
                disabled={!moveTargetId}
              >
                <ArrowRightLeft className="w-5 h-5" />
                העבר
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
