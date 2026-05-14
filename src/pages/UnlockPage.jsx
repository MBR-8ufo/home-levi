import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, KeyRound } from 'lucide-react';

export default function UnlockPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const expected = import.meta.env.VITE_HOUSEHOLD_ACCESS_CODE;
    if (!expected) {
      setError('קוד הבית לא הוגדר. הוסיפו VITE_HOUSEHOLD_ACCESS_CODE ל-.env.local');
      setLoading(false);
      return;
    }
    if (code.trim() !== expected) {
      setError('קוד שגוי, נסו שוב');
      setLoading(false);
      return;
    }
    localStorage.setItem('levy_household_unlocked', 'true');
    navigate('/select-user', { replace: true });
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-cream-50 via-warm-50 to-sand-100 p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-warm-500 mx-auto mb-4 flex items-center justify-center shadow-card">
            <Home className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-navy-500 mb-2">ברוכים הבאים</h1>
          <p className="text-navy-500/80">לניהול הבית של משפחת לוי</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label htmlFor="code" className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              קוד בית
            </label>
            <input
              id="code"
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="input text-center text-lg tracking-widest"
              placeholder="הזינו את קוד הבית"
              autoFocus
              autoComplete="off"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 text-red-600 px-4 py-2 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading || !code}
          >
            {loading ? 'בודק...' : 'כניסה'}
          </button>
        </form>

        <p className="text-center text-xs text-navy-500/60 mt-6">
          האפליקציה פרטית לבני משפחת לוי
        </p>
      </div>
    </main>
  );
}
