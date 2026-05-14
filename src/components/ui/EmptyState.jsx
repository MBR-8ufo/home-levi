import { Inbox } from 'lucide-react';

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="w-16 h-16 rounded-full bg-cream-100 flex items-center justify-center mb-4">
        {icon || <Inbox className="w-8 h-8 text-warm-400" />}
      </div>
      <h3 className="text-lg font-semibold text-navy-500 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
