import type { ActivityCategory } from '../types/activity';

interface CategoryConfig {
  label: string;
  icon: string;
  color: string;
}

export const CATEGORY_CONFIG: Record<ActivityCategory, CategoryConfig> = {
  sports: { label: 'Sports', icon: '⚽', color: '#22c55e' },
  arts: { label: 'Arts', icon: '🎨', color: '#ec4899' },
  stem: { label: 'STEM', icon: '🔬', color: '#3b82f6' },
  music: { label: 'Music', icon: '🎵', color: '#a855f7' },
  outdoors: { label: 'Outdoors', icon: '🌲', color: '#16a34a' },
  reading: { label: 'Reading', icon: '📚', color: '#f59e0b' },
  social: { label: 'Social', icon: '👫', color: '#f97316' },
  camps: { label: 'Camps', icon: '🏕️', color: '#14b8a6' },
  classes: { label: 'Classes', icon: '📝', color: '#6366f1' },
  events: { label: 'Events', icon: '🎉', color: '#ef4444' },
};

export const CITIES = [
  'All Cities',
  'Chelmsford',
  'Lowell',
  'Westford',
  'Dracut',
  'Billerica',
  'Tewksbury',
  'Tyngsborough',
];

export const AGE_RANGE = { min: 0, max: 18 };
