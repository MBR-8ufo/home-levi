import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-cream-50">
      <div className="max-w-2xl mx-auto app-content">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}
