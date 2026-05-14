import Header from '../components/layout/Header.jsx';
import TaskForm from '../components/tasks/TaskForm.jsx';

export default function NewTaskPage() {
  return (
    <>
      <Header title="משימה חדשה" back />
      <div className="p-4">
        <TaskForm />
      </div>
    </>
  );
}
