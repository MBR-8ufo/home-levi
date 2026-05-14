import { NavLink, useLocation } from 'react-router-dom';
import { Home, ListTodo, Archive, History, User } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const items = [
  { to: '/dashboard', label: 'בית', icon: Home },
  { to: '/my-tasks', label: 'המשימות שלי', icon: ListTodo },
  { to: '/storage', label: 'אחסון', icon: Archive },
  { to: '/activity', label: 'שינויים', icon: History },
  { to: '/settings', label: 'משתמש', icon: User },
];

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-cream-200 shadow-soft">
      <div
        className="max-w-2xl mx-auto grid grid-cols-5"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {items.map(({ to, label, icon: Icon }) => {
          const active = pathname === to || pathname.startsWith(to + '/');
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'flex flex-col items-center gap-1 py-2.5 text-xs transition',
                active ? 'text-warm-500' : 'text-gray-400 hover:text-navy-500'
              )}
            >
              <Icon className={cn('w-6 h-6', active && 'stroke-[2.5]')} />
              <span className={cn(active && 'font-semibold')}>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
