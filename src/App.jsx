import { Routes, Route, Navigate } from 'react-router-dom';
import { useUser } from './contexts/UserContext.jsx';
import LoadingState from './components/ui/LoadingState.jsx';
import HouseholdGate from './components/auth/HouseholdGate.jsx';
import AppLayout from './components/layout/AppLayout.jsx';

import UnlockPage from './pages/UnlockPage.jsx';
import SelectUserPage from './pages/SelectUserPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MyTasksPage from './pages/MyTasksPage.jsx';
import AllTasksPage from './pages/AllTasksPage.jsx';
import NewTaskPage from './pages/NewTaskPage.jsx';
import EditTaskPage from './pages/EditTaskPage.jsx';
import StorageListPage from './pages/StorageListPage.jsx';
import StorageDetailPage from './pages/StorageDetailPage.jsx';
import NewStorageAreaPage from './pages/NewStorageAreaPage.jsx';
import EditStorageAreaPage from './pages/EditStorageAreaPage.jsx';
import SearchItemsPage from './pages/SearchItemsPage.jsx';
import ActivityPage from './pages/ActivityPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function RootRedirect() {
  const { currentUser, isLoading } = useUser();
  if (isLoading) return <LoadingState />;

  const unlocked = localStorage.getItem('levy_household_unlocked') === 'true';
  if (!unlocked) return <Navigate to="/unlock" replace />;
  if (!currentUser) return <Navigate to="/select-user" replace />;
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/unlock" element={<UnlockPage />} />
      <Route path="/select-user" element={<SelectUserPage />} />

      <Route
        element={
          <HouseholdGate>
            <AppLayout />
          </HouseholdGate>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/my-tasks" element={<MyTasksPage />} />
        <Route path="/tasks" element={<AllTasksPage />} />
        <Route path="/tasks/new" element={<NewTaskPage />} />
        <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
        <Route path="/storage" element={<StorageListPage />} />
        <Route path="/storage/new" element={<NewStorageAreaPage />} />
        <Route path="/storage/search" element={<SearchItemsPage />} />
        <Route path="/storage/:id" element={<StorageDetailPage />} />
        <Route path="/storage/:id/edit" element={<EditStorageAreaPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
