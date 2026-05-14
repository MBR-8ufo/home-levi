import { useNavigate } from 'react-router-dom';
import { LogOut, Lock } from 'lucide-react';
import { useUser } from '../contexts/UserContext.jsx';
import Header from '../components/layout/Header.jsx';
import UserAvatar from '../components/auth/UserAvatar.jsx';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useUser();

  function switchUser() {
    setCurrentUser(null);
    navigate('/select-user');
  }

  function lockHousehold() {
    setCurrentUser(null);
    localStorage.removeItem('levy_household_unlocked');
    navigate('/unlock');
  }

  return (
    <>
      <Header title="המשתמש שלי" />
      <div className="p-4 space-y-4">
        {currentUser && (
          <div className="card flex items-center gap-3">
            <UserAvatar user={currentUser} size="lg" />
            <div>
              <div className="text-lg font-bold text-navy-500">
                {currentUser.display_name}
              </div>
              <div className="text-sm text-gray-500" dir="ltr">
                @{currentUser.username}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <button type="button" onClick={switchUser} className="btn btn-secondary w-full">
            <LogOut className="w-5 h-5" />
            החלפת משתמש
          </button>
          <button type="button" onClick={lockHousehold} className="btn btn-ghost w-full">
            <Lock className="w-5 h-5" />
            נעילת האפליקציה
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          ניהול הבית של משפחת לוי
        </p>
      </div>
    </>
  );
}
