import { cn } from '../../lib/utils.js';

export default function UserAvatar({ user, size = 'md', className }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
  };
  if (!user) {
    return (
      <div
        className={cn(
          'rounded-full bg-gray-200 flex items-center justify-center',
          sizes[size],
          className
        )}
      >
        ?
      </div>
    );
  }
  const initial = user.display_name?.charAt(0) || '?';
  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center text-white font-bold overflow-hidden',
        sizes[size],
        className
      )}
      style={{ backgroundColor: user.color || '#F4A261' }}
    >
      {user.avatar_url ? (
        <img
          src={user.avatar_url}
          alt={user.display_name}
          className="w-full h-full object-cover"
        />
      ) : (
        initial
      )}
    </div>
  );
}
