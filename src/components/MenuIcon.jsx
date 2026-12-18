import React from 'react';
import { Briefcase } from 'lucide-react';
import { menuIconMap } from '../lib/menuIconMap';

/**
 * Renders an icon chosen in the admin Menu Manager (stored as a lucide name
 * such as "cpu"). Unknown names fall back to a neutral icon.
 */
export default function MenuIcon({ name, size = 16, className, fallback = true }) {
  const Icon = (name && menuIconMap[name]) || (fallback ? Briefcase : null);
  return Icon ? <Icon size={size} className={className} /> : null;
}
