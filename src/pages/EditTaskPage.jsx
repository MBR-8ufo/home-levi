import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import TaskForm from '../components/tasks/TaskForm.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function EditTaskPage() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('tasks').select('*').eq('id', id).maybeSingle();
      setTask(data);
      setLoading(false);
    })();
  }, [id]);

  return (
    <>
      <Header title="עריכת משימה" back />
      <div className="p-4">
        {loading ? (
          <LoadingState />
        ) : !task ? (
          <EmptyState title="המשימה לא נמצאה" />
        ) : (
          <TaskForm task={task} />
        )}
      </div>
    </>
  );
}
