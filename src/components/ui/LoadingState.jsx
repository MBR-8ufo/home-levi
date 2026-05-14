export default function LoadingState({ message = 'טוען...' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-warm-200 border-t-warm-500 rounded-full animate-spin" />
      <p className="text-navy-500 text-sm">{message}</p>
    </div>
  );
}
