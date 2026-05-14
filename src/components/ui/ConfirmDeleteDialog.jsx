import { AlertTriangle } from 'lucide-react';

export default function ConfirmDeleteDialog({
  open,
  title = 'אישור מחיקה',
  message = 'האם אתם בטוחים שברצונכם למחוק?',
  onConfirm,
  onCancel,
  loading,
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-card max-w-sm w-full p-6">
        <div className="flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-navy-500 mb-1">{title}</h3>
          <p className="text-sm text-gray-600 mb-5">{message}</p>
          <div className="flex gap-2 w-full">
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary flex-1"
              disabled={loading}
            >
              ביטול
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="btn btn-danger flex-1"
              disabled={loading}
            >
              {loading ? 'מוחק...' : 'מחק'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
