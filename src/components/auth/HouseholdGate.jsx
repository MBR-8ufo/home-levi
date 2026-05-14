import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../../contexts/UserContext.jsx';
import LoadingState from '../ui/LoadingState.jsx';

export default function HouseholdGate({ children }) {
  const { currentUser, isLoading } = useUser();
  const [unlocked, setUnlocked] = useState(null);

  useEffect(() => {
    setUnlocked(localStorage.getItem('levy_household_unlocked') === 'true');
  }, []);

  if (isLoading || unlocked === null) {
    return (
      <div className="min-h-screen bg-cream-50">
        <LoadingState />
      </div>
    );
  }

  if (!unlocked) return <Navigate to="/unlock" replace />;
  if (!currentUser) return <Navigate to="/select-user" replace />;

  return children;
}
