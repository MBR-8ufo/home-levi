import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client.js';

const UserContext = createContext(undefined);
const STORAGE_KEY = 'levy_current_user_id';

export function UserProvider({ children }) {
  const [currentUser, setCurrentUserState] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = async () => {
    const userId = localStorage.getItem(STORAGE_KEY);
    if (!userId) {
      setIsLoading(false);
      return;
    }
    try {
      const { data } = await supabase
        .from('household_users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      if (data) setCurrentUserState(data);
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to load user:', e);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadUser();
  }, []);

  const setCurrentUser = (user) => {
    setCurrentUserState(user);
    if (user) localStorage.setItem(STORAGE_KEY, user.id);
    else localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <UserContext.Provider
      value={{ currentUser, setCurrentUser, isLoading, refreshUser: loadUser }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
