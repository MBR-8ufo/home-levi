import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ListTodo } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import { useUser } from '../contexts/UserContext.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { logActivity } from '../lib/activity.js';
import Header from '../components/layout/Header.jsx';
import TaskCard from '../components/tasks/TaskCard.jsx';
import TaskFilters from '../components/tasks/TaskFilters.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function AllTasksPage() {
  const { currentUser } = useUser();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');

  useEffect(() => {
    (async () => {
      const [tasksRes, usersRes] = await Promise.all([
        supabase
          .from('tasks')
          .select('*, assigned_user:household_users!tasks_assigned_user_id_fkey(*)')
          .order('status', { ascending: true })
          .order('priority', { ascending: false })
          .order('due_date', { ascending: true, nullsFirst: false }),
        supabase.from('household_users').select('*').order('display_name'),
      ]);
      setTasks(tasksRes.data || []);
      setUsers(usersRes.data || []);
      setLoading(false);
    })();
  }, []);

  async function toggleTask(task) {
    if (!currentUser) return;
    const newStatus = task.status === 'done' ? 'open' : 'done';
    await supabase
      .from('tasks')
      .update({ status: newStatus, updated_by: currentUser.id })
      .eq('id', task.id);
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
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );
    showToast(newStatus === 'done' ? 'סומן כבוצע' : 'נפתח מחדש');
  }

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (userFilter === 'unassigned' && t.assigned_user_id) return false;
      if (
        userFilter !== 'all' &&
        userFilter !== 'unassigned' &&
        t.assigned_user_id !== userFilter
      )
        return false;
      if (search && !t.title.includes(search) && !(t.description || '').includes(search))
        return false;
      return true;
    });
  }, [tasks, statusFilter, categoryFilter, userFilter, search]);

  return (
    <>
      <Header
        title="כל המשימות"
        action={
          <Link to="/tasks/new" className="p-2 -ml-2 text-warm-500" aria-label="משימה חדשה">
            <Plus className="w-6 h-6" />
          </Link>
        }
      />

      <div className="p-4 space-y-3">
        <SearchBar value={search} onChange={setSearch} placeholder="חיפוש משימה..." />
        <TaskFilters
          users={users}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          userFilter={userFilter}
          setUserFilter={setUserFilter}
        />

        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<ListTodo className="w-8 h-8 text-warm-400" />}
            title="לא נמצאו משימות"
            description="נסו לשנות את הסינון או צרו משימה חדשה."
            action={
              <Link to="/tasks/new" className="btn btn-primary">
                <Plus className="w-5 h-5" />
                משימה חדשה
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((t) => (
              <TaskCard key={t.id} task={t} onToggle={toggleTask} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
