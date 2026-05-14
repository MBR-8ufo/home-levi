import Header from '../components/layout/Header.jsx';
import StorageAreaForm from '../components/storage/StorageAreaForm.jsx';

export default function NewStorageAreaPage() {
  return (
    <>
      <Header title="אזור אחסון חדש" back />
      <div className="p-4">
        <StorageAreaForm />
      </div>
    </>
  );
}
