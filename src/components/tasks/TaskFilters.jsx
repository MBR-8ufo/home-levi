import {
  TASK_STATUSES,
  TASK_CATEGORIES,
  TASK_STATUS_LABELS,
  TASK_CATEGORY_LABELS,
} from '../../lib/constants.js';

export default function TaskFilters({
  users,
  statusFilter,
  setStatusFilter,
  categoryFilter,
  setCategoryFilter,
  userFilter,
  setUserFilter,
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <select
        className="input"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
      >
        <option value="all">כל הסטטוסים</option>
        {TASK_STATUSES.map((s) => (
          <option key={s} value={s}>
            {TASK_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
      <select
        className="input"
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
      >
        <option value="all">כל הקטגוריות</option>
        {TASK_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {TASK_CATEGORY_LABELS[c]}
          </option>
        ))}
      </select>
      <select className="input" value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
        <option value="all">כל המשתמשים</option>
        <option value="unassigned">לא משויך</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.display_name}
          </option>
        ))}
      </select>
    </div>
  );
}
