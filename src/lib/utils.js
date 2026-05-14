import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';
import { he } from 'date-fns/locale';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(date) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: he });
}

export function formatDate(date) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'd בMMMM yyyy', { locale: he });
}

export function formatShortDate(date) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, 'd/M/yy', { locale: he });
}

export function isOverdue(date, status) {
  if (!date || status === 'done') return false;
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
}
