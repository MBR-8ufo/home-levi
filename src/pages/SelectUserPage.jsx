import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, UserPlus, ChevronLeft } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import { useUser } from '../contexts/UserContext.jsx';
import { useToast } from '../hooks/useToast.jsx';
import { logActivity } from '../lib/activity.js';
import { USER_COLORS } from '../lib/constants.js';
import UserAvatar from '../components/auth/UserAvatar.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function SelectUserPage() {
  const navigate = useNavigate();
  const { setCurrentUser } = useUser();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [color, setColor] = useState(USER_COLORS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    const unlocked = localStorage.getItem('levy_household_unlocked') === 'true';
    if (!unlocked) {
      navigate('/unlock', { replace: true });
      return;
    }
    loadUsers();
  }, [navigate]);

  async function loadUsers() {
    const { data, error } = await supabase
      .from('household_users')
      .select('*')
      .order('created_at', { ascending: true });
    if (error) {
      showToast('שגיאה בטעינת משתמשים', 'error');
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  }

  function chooseUser(user) {
    setCurrentUser(user);
    navigate('/dashboard', { replace: true });
  }

  async function handleCreate(e) {
    e.preventDefault();
    setFormError(null);
    if (!displayName.trim() || !username.trim()) {
      setFormError('יש למלא את כל השדות');
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase
      .from('household_users')
      .insert({
        username: username.trim().toLowerCase(),
        display_name: displayName.trim(),
        color,
      })
      .select()
      .single();
    setSubmitting(false);
    if (error) {
      if (error.code === '23505') setFormError('שם משתמש כבר קיים');
      else setFormError('שגיאה ביצירת משתמש');
      return;
    }
    await logActivity({
      userId: data.id,
      actionType: 'user_created',
      entityType: 'user',
      entityId: data.id,
      description: `נוצר משתמש חדש בשם ${data.display_name}`,
    });
    showToast(`ברוכים הבאים, ${data.display_name}!`);
    setCurrentUser(data);
    navigate('/dashboard', { replace: true });
  }

  if (loading) return <LoadingState message="טוען משתמשים..." />;

  return (
    <main className="min-h-screen bg-cream-50 p-6">
      <div className="max-w-md mx-auto">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-navy-500 mb-1">מי משתמש?</h1>
          <p className="text-navy-500/70 text-sm">בחרו את המשתמש שלכם</p>
        </header>

        {!showForm ? (
          <>
            <div className="space-y-3 mb-6">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => chooseUser(u)}
                  className="card w-full flex items-center gap-3 hover:bg-cream-100 transition text-right"
                >
                  <UserAvatar user={u} size="md" />
                  <div className="flex-1 text-right">
                    <div className="font-medium text-navy-500">{u.display_name}</div>
                    <div className="text-xs text-gray-500" dir="ltr">
                      @{u.username}
                    </div>
                  </div>
                  <ChevronLeft className="w-5 h-5 text-gray-400" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="btn btn-secondary w-full"
            >
              <UserPlus className="w-5 h-5" />
              יצירת משתמש חדש
            </button>
          </>
        ) : (
          <form onSubmit={handleCreate} className="card space-y-4">
            <h2 className="text-lg font-semibold text-navy-500">משתמש חדש</h2>

            <div>
              <label htmlFor="displayName">שם להצגה</label>
              <input
                id="displayName"
                type="text"
                className="input"
                placeholder="לדוגמה: דניאל לוי"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="username">שם משתמש (באנגלית)</label>
              <input
                id="username"
                type="text"
                className="input"
                placeholder="daniel"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                dir="ltr"
              />
            </div>

            <div>
              <label>בחירת צבע</label>
              <div className="flex gap-2 flex-wrap">
                {USER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-10 h-10 rounded-full transition ${
                      color === c ? 'ring-4 ring-offset-2 ring-warm-400' : ''
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`בחר צבע ${c}`}
                  />
                ))}
              </div>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 text-red-600 px-4 py-2 text-sm text-center">
                {formError}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-secondary flex-1"
              >
                ביטול
              </button>
              <button type="submit" className="btn btn-primary flex-1" disabled={submitting}>
                <Plus className="w-5 h-5" />
                {submitting ? 'יוצר...' : 'יצירה'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
