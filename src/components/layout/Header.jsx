import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function Header({ title, back, action }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 bg-cream-50/95 backdrop-blur-sm border-b border-cream-200">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
        {back && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 -mr-2 text-navy-500 hover:bg-cream-100 rounded-full transition"
            aria-label="חזרה"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
        <h1 className="flex-1 text-lg font-bold text-navy-500 truncate">{title}</h1>
        {action}
      </div>
    </header>
  );
}
