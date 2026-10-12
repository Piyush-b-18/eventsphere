import { Code, Music, Trophy, BookOpen, Wrench } from 'lucide-react';

export const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop'];

export const CATEGORY_STYLES = {
  Technical: { badge: 'bg-blue-100 text-blue-800', soft: 'bg-blue-50 text-blue-700', icon: Code },
  Cultural: { badge: 'bg-pink-100 text-pink-800', soft: 'bg-pink-50 text-pink-700', icon: Music },
  Sports: { badge: 'bg-green-100 text-green-800', soft: 'bg-green-50 text-green-700', icon: Trophy },
  Academic: { badge: 'bg-amber-100 text-amber-800', soft: 'bg-amber-50 text-amber-700', icon: BookOpen },
  Workshop: { badge: 'bg-purple-100 text-purple-800', soft: 'bg-purple-50 text-purple-700', icon: Wrench },
};

export const DEPARTMENTS = [
  'AI and Data Science',
  'Computer Engineering',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electronics and Telecommunication',
];