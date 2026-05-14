import { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import ActivityLogList from '../components/activity/ActivityLogList.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';

export default function ActivityPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('activity_logs')
        .select('*, user:household_users(*)')
        .order('created_at', { ascending: false })
        .limit(100);
      setLogs(data || []);
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <Header title="יומן שינויים" />
      <div className="p-4">
        {loading ? (
          <LoadingState />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={<History className="w-8 h-8 text-sand-300" />}
            title="אין שינויים עדיין"
            description="כל פעולה באפליקציה תופיע כאן."
          />
        ) : (
          <ActivityLogList logs={logs} />
        )}
      </div>
    </>
  );
}
