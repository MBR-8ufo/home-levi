import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ListTodo } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import { useUser } from '../contexts/UserContext.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { logActivity } from '../lib/activity.js';
import Header from '../components/layout/Header.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function MyTasksPage() {
  const { currentUser } = useUser();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  async function load() {
    if (!currentUser) return;
    const { data } = await supabase
      .from('tasks')
      .select('*, assigned_user:household_users!tasks_assigned_user_id_fkey(*)')
      .eq('assigned_user_id', currentUser.id)
      .order('status', { ascending: true })
      .order('priority', { ascending: false })
      .order('due_date', { ascending: true, nullsFirst: false });
    setTasks(data || []);
    setLoading(false);
  }

  async function toggleTask(task) {
    if (!currentUser) return;
    const newStatus = task.status === 'done' ? 'open' : 'done';
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus, updated_by: currentUser.id })
      .eq('id', task.id);
    if (error) {
      showToast('שגיאה בעדכון', 'error');
      return;
    }
    await logActivity({
      userId: currentUser.id,
      actionType: newStatus === 'done' ? 'completed' : 'reopened',
      entityType: 'task',
      entityId: task.id,
      description:
        newStatus === 'done'
          ? `${currentUser.display_name} סימן/ה את '${task.title}' כבוצע`
          : `${currentUser.display_name} פתח/ה מחדש את '${task.title}'`,
    });
    showToast(newStatus === 'done' ? 'סומן כבוצע' : 'נפתח מחדש');
    load();
  }

  return (
    <>
      <Header
        title="המשימות שלי"
        action={
          <Link to="/tasks/new" className="p-2 -ml-2 text-warm-500" aria-label="משימה חדשה">
            <Plus className="w-6 h-6" />
          </Link>
        }
      />

      <div className="p-4">
        {loading ? (
          <LoadingState />
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={<ListTodo className="w-8 h-8 text-warm-400" />}
            title="אין משימות שמשויכות אליך"
            description="כשמשהו ישויך אליך, זה יופיע כאן."
            action={
              <Link to="/tasks/new" className="btn btn-primary">
                <Plus className="w-5 h-5" />
                משימה חדשה
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {tasks.map((t) => (
              <TaskCard key={t.id} task={t} onToggle={toggleTask} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
