import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase/client.js';
import Header from '../components/layout/Header.jsx';
import StorageAreaForm from '../components/storage/StorageAreaForm.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function EditStorageAreaPage() {
  const { id } = useParams();
  const [area, setArea] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('storage_areas')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      setArea(data);
      setLoading(false);
    })();
  }, [id]);

  return (
    <>
      <Header title="עריכת אזור אחסון" back />
      <div className="p-4">
        {loading ? (
          <LoadingState />
        ) : !area ? (
          <EmptyState title="האזור לא נמצא" />
        ) : (
          <StorageAreaForm area={area} />
        )}
      </div>
    </>
  );
}
