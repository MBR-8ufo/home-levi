import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Archive,
  FileText,
  History,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Clock,
  Box,
} from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import { useUser } from '../contexts/UserContext.jsx';
import { formatRelativeTime } from '../lib/utils.js';
import Header from '../components/layout/Header.jsx';
import UserAvatar from '../components/auth/UserAvatar.jsx';

export default function DashboardPage() {
  const { currentUser, setCurrentUser } = useUser();
  const navigate = useNavigate();

  const [myTasks, setMyTasks] = useState([]);
  const [openTasks, setOpenTasks] = useState(0);
  const [urgentTasks, setUrgentTasks] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentAreas, setRecentAreas] = useState([]);

  useEffect(() => {
    if (currentUser) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  async function loadData() {
    if (!currentUser) return;

    const [myTasksRes, openCountRes, urgentRes, activityRes, areasRes] = await Promise.all([
      supabase
        .from('tasks')
        .select('*')
        .eq('assigned_user_id', currentUser.id)
        .neq('status', 'done')
        .order('priority', { ascending: false })
        .limit(5),
      supabase.from('tasks').select('id', { count: 'exact', head: true }).neq('status', 'done'),
      supabase
        .from('tasks')
        .select('*')
        .eq('priority', 'high')
        .neq('status', 'done')
        .limit(3),
      supabase
        .from('activity_logs')
        .select('*, user:household_users(*)')
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('storage_areas')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(3),
    ]);

    setMyTasks(myTasksRes.data || []);
    setOpenTasks(openCountRes.count || 0);
    setUrgentTasks(urgentRes.data || []);
    setRecentActivity(activityRes.data || []);
    setRecentAreas(areasRes.data || []);
  }

  function switchUser() {
    setCurrentUser(null);
    navigate('/select-user');
  }

  if (!currentUser) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'בוקר טוב' : hour < 18 ? 'צהריים טובים' : 'ערב טוב';

  return (
    <>
      <Header
        title="הבית של משפחת לוי"
        action={
          <button
            type="button"
            onClick={switchUser}
            className="p-2 -ml-2"
            aria-label="החלף משתמש"
          >
            <UserAvatar user={currentUser} size="sm" />
          </button>
        }
      />

      <div className="p-4 space-y-5">
        <section className="bg-gradient-to-l from-warm-500 to-warm-400 rounded-2xl p-5 text-white shadow-card">
          <div className="text-sm opacity-90">{greeting}</div>
          <h2 className="text-2xl font-bold">{currentUser.display_name}</h2>
          <div className="text-sm opacity-90 mt-1">
            {myTasks.length > 0
              ? `יש לך ${myTasks.length} משימות פעילות`
              : 'אין משימות פעילות 🎉'}
          </div>
        </section>

        <section className="grid grid-cols-3 gap-2">
          <Link to="/tasks" className="card flex flex-col items-center text-center py-3">
            <Clock className="w-6 h-6 text-warm-500 mb-1" />
            <div className="text-2xl font-bold text-navy-500">{openTasks}</div>
            <div className="text-xs text-gray-500">פתוחות</div>
          </Link>
          <Link to="/my-tasks" className="card flex flex-col items-center text-center py-3">
            <CheckCircle2 className="w-6 h-6 text-sage-500 mb-1" />
            <div className="text-2xl font-bold text-navy-500">{myTasks.length}</div>
            <div className="text-xs text-gray-500">שלי</div>
          </Link>
          <Link to="/tasks" className="card flex flex-col items-center text-center py-3">
            <AlertCircle className="w-6 h-6 text-red-500 mb-1" />
            <div className="text-2xl font-bold text-navy-500">{urgentTasks.length}</div>
            <div className="text-xs text-gray-500">דחופות</div>
          </Link>
        </section>

        <section>
          <h3 className="font-semibold text-navy-500 mb-2">פעולות מהירות</h3>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/tasks/new" className="card flex items-center gap-2 hover:bg-cream-100">
              <Plus className="w-5 h-5 text-warm-500" />
              <span className="text-sm font-medium">משימה חדשה</span>
            </Link>
            <Link to="/storage/new" className="card flex items-center gap-2 hover:bg-cream-100">
              <Archive className="w-5 h-5 text-sage-500" />
              <span className="text-sm font-medium">אזור אחסון</span>
            </Link>
            <Link
              to="/storage/search"
              className="card flex items-center gap-2 hover:bg-cream-100"
            >
              <FileText className="w-5 h-5 text-navy-500" />
              <span className="text-sm font-medium">חיפוש פריט</span>
            </Link>
            <Link to="/activity" className="card flex items-center gap-2 hover:bg-cream-100">
              <History className="w-5 h-5 text-sand-300" />
              <span className="text-sm font-medium">שינויים</span>
            </Link>
          </div>
        </section>

        {recentActivity.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-navy-500">שינויים אחרונים</h3>
              <Link to="/activity" className="text-xs text-warm-500">
                הכל ←
              </Link>
            </div>
            <div className="space-y-2">
              {recentActivity.map((log) => (
                <div key={log.id} className="card py-2.5 flex items-center gap-3">
                  <UserAvatar user={log.user} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-navy-500 truncate">{log.description}</p>
                    <p className="text-xs text-gray-400">
                      {formatRelativeTime(log.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {recentAreas.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-navy-500">אזורי אחסון אחרונים</h3>
              <Link to="/storage" className="text-xs text-warm-500">
                הכל ←
              </Link>
            </div>
            <div className="space-y-2">
              {recentAreas.map((a) => (
                <Link
                  key={a.id}
                  to={`/storage/${a.id}`}
                  className="card flex items-center gap-3 hover:bg-cream-100"
                >
                  <div className="w-10 h-10 rounded-xl bg-sage-100 flex items-center justify-center">
                    <Box className="w-5 h-5 text-sage-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-navy-500">{a.name}</div>
                    {a.location && <div className="text-xs text-gray-500">{a.location}</div>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <button type="button" onClick={switchUser} className="btn btn-ghost w-full text-sm">
          <LogOut className="w-4 h-4" />
          החלפת משתמש
        </button>
      </div>
    </>
  );
}
