import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
  ArrowRightLeft,
  ImagePlus,
  ImageMinus,
  UserPlus,
  Activity,
} from 'lucide-react';
import UserAvatar from '../auth/UserAvatar.jsx';
import { formatRelativeTime } from '../../lib/utils.js';

const iconForAction = {
  created: { icon: Plus, color: 'text-sage-500 bg-sage-50' },
  updated: { icon: Pencil, color: 'text-navy-500 bg-cream-100' },
  deleted: { icon: Trash2, color: 'text-red-500 bg-red-50' },
  completed: { icon: CheckCircle2, color: 'text-sage-600 bg-sage-100' },
  reopened: { icon: RotateCcw, color: 'text-warm-500 bg-warm-50' },
  moved: { icon: ArrowRightLeft, color: 'text-navy-500 bg-sand-100' },
  image_added: { icon: ImagePlus, color: 'text-sage-500 bg-sage-50' },
  image_deleted: { icon: ImageMinus, color: 'text-red-500 bg-red-50' },
  user_created: { icon: UserPlus, color: 'text-warm-500 bg-warm-50' },
};

export default function ActivityLogList({ logs }) {
  return (
    <div className="space-y-2">
      {logs.map((log) => {
        const meta = iconForAction[log.action_type] || {
          icon: Activity,
          color: 'text-gray-500 bg-gray-50',
        };
        const Icon = meta.icon;
        return (
          <div key={log.id} className="card flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-navy-500">{log.description}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatRelativeTime(log.created_at)}
              </p>
            </div>
            {log.user && <UserAvatar user={log.user} size="sm" className="shrink-0" />}
          </div>
        );
      })}
    </div>
  );
}
