import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase/client.js';
import { useUser } from '../../contexts/UserContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import { logActivity } from '../../lib/activity.js';
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_CATEGORIES,
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_CATEGORY_LABELS,
} from '../../lib/constants.js';
import ConfirmDeleteDialog from '../ui/ConfirmDeleteDialog.jsx';

export default function TaskForm({ task }) {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [assignedUserId, setAssignedUserId] = useState(task?.assigned_user_id || '');
  const [status, setStatus] = useState(task?.status || 'open');
  const [priority, setPriority] = useState(task?.priority || 'normal');
  const [category, setCategory] = useState(task?.category || 'general');
  const [dueDate, setDueDate] = useState(task?.due_date || '');

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('household_users')
        .select('*')
        .order('display_name');
      if (data) setUsers(data);
    })();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !currentUser) return;
    setSaving(true);

    if (task) {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: title.trim(),
          description: description.trim() || null,
          assigned_user_id: assignedUserId || null,
          status,
          priority,
          category,
          due_date: dueDate || null,
          updated_by: currentUser.id,
        })
        .eq('id', task.id);

      if (error) {
        showToast('שגיאה בשמירה', 'error');
        setSaving(false);
        return;
      }

      const statusChanged = task.status !== status;
      let actionType = 'updated';
      let desc = `${currentUser.display_name} עדכן/ה את '${title.trim()}'`;
      if (statusChanged && status === 'done') {
        actionType = 'completed';
        desc = `${currentUser.display_name} סימן/ה את '${title.trim()}' כבוצע`;
      } else if (statusChanged && task.status === 'done') {
        actionType = 'reopened';
        desc = `${currentUser.display_name} פתח/ה מחדש את '${title.trim()}'`;
      }

      await logActivity({
        userId: currentUser.id,
        actionType,
        entityType: 'task',
        entityId: task.id,
        description: desc,
      });
      showToast('המשימה עודכנה');
    } else {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          assigned_user_id: assignedUserId || null,
          status,
          priority,
          category,
          due_date: dueDate || null,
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
        entityType: 'task',
        entityId: data.id,
        description: `${currentUser.display_name} יצר/ה את המשימה '${title.trim()}'`,
      });
      showToast('המשימה נוצרה');
    }

    setSaving(false);
    navigate('/tasks');
  }

  async function handleDelete() {
    if (!task || !currentUser) return;
    setDeleting(true);
    const { error } = await supabase.from('tasks').delete().eq('id', task.id);
    if (error) {
      showToast('שגיאה במחיקה', 'error');
      setDeleting(false);
      return;
    }
    await logActivity({
      userId: currentUser.id,
      actionType: 'deleted',
      entityType: 'task',
      entityId: task.id,
      description: `${currentUser.display_name} מחק/ה את המשימה '${task.title}'`,
    });
    showToast('המשימה נמחקה');
    navigate('/tasks');
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card space-y-4">
          <div>
            <label htmlFor="title">כותרת *</label>
            <input
              id="title"
              type="text"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="status">סטטוס</label>
              <select
                id="status"
                className="input"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="priority">עדיפות</label>
              <select
                id="priority"
                className="input"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {TASK_PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="category">קטגוריה</label>
              <select
                id="category"
                className="input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {TASK_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dueDate">תאריך יעד</label>
              <input
                id="dueDate"
                type="date"
                className="input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="assigned">שיוך משתמש</label>
            <select
              id="assigned"
              className="input"
              value={assignedUserId}
              onChange={(e) => setAssignedUserId(e.target.value)}
            >
              <option value="">לא משויך</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.display_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          {task && (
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
            {saving ? 'שומר...' : task ? 'עדכון' : 'יצירה'}
          </button>
        </div>
      </form>

      <ConfirmDeleteDialog
        open={showConfirm}
        title="מחיקת משימה"
        message={`האם למחוק את המשימה "${task?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
        loading={deleting}
      />
    </>
  );
}
