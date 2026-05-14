import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'חיפוש...' }) {
  return (
    <div className="relative">
      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input pr-10 pl-10"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy-500"
          aria-label="נקה"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
