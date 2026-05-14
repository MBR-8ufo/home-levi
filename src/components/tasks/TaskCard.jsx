import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Calendar, AlertCircle } from 'lucide-react';
import {
  TASK_STATUS_LABELS,
  TASK_PRIORITY_LABELS,
  TASK_CATEGORY_LABELS,
  TASK_PRIORITY_COLORS,
} from '../../lib/constants.js';
import { formatShortDate, isOverdue, cn } from '../../lib/utils.js';
import UserAvatar from '../auth/UserAvatar.jsx';

export default function TaskCard({ task, onToggle }) {
  const isDone = task.status === 'done';
  const overdue = isOverdue(task.due_date, task.status);

  return (
    <div className={cn('card flex items-start gap-3 transition', isDone && 'opacity-60')}>
      {onToggle && (
        <button
          type="button"
          onClick={() => onToggle(task)}
          className="mt-0.5 text-warm-500 hover:scale-110 transition shrink-0"
          aria-label={isDone ? 'פתח מחדש' : 'סמן כבוצע'}
        >
          {isDone ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
        </button>
      )}

      <Link to={`/tasks/${task.id}/edit`} className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3
            className={cn(
              'font-semibold text-navy-500 break-words',
              isDone && 'line-through'
            )}
          >
            {task.title}
          </h3>
        </div>

        {task.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-2">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className={cn('badge', TASK_PRIORITY_COLORS[task.priority])}>
            {TASK_PRIORITY_LABELS[task.priority]}
          </span>
          {task.category && (
            <span className="badge bg-cream-100 text-navy-500">
              {TASK_CATEGORY_LABELS[task.category]}
            </span>
          )}
          {task.due_date && (
            <span
              className={cn(
                'badge flex items-center gap-1',
                overdue ? 'bg-red-100 text-red-600' : 'bg-sage-50 text-sage-600'
              )}
            >
              {overdue ? <AlertCircle className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
              {formatShortDate(task.due_date)}
            </span>
          )}
          {!onToggle && (
            <span className="badge bg-gray-100 text-gray-600">
              {TASK_STATUS_LABELS[task.status]}
            </span>
          )}
        </div>
      </Link>

      {task.assigned_user && (
        <UserAvatar user={task.assigned_user} size="sm" className="shrink-0" />
      )}
    </div>
  );
}
