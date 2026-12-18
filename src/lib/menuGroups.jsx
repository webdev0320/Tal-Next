import React from 'react';
import { Briefcase } from 'lucide-react';
import MenuIcon from '../components/MenuIcon';

/**
 * Turns the admin menu children of a mega-menu item (Services, Who We Assist)
 * into the categories the dropdown shows:
 *
 *   top item (e.g. "Who We Assist")
 *     Level 1  -> category in the left column
 *       Level 2  -> link with an icon in the grid
 *         Level 3  -> small link under that link
 *
 * Every group looks like { to, icon, sections: [{ title, items: [...] }] } and
 * every item like { label, to, icon, color, desc?, sub?: [{ label, to, icon? }] }.
 * Icons are always React elements so the desktop and mobile menus can share them.
 *
 * Backward compatible: if the admin menu has no Level 1 categories yet (a flat
 * list of links), the links are sorted into the built-in categories by URL.
 */

const PALETTE = [
  'bg-emerald-50 text-emerald-600',
  'bg-sky-50 text-sky-600',
  'bg-violet-50 text-violet-600',
  'bg-amber-50 text-amber-600',
  'bg-rose-50 text-rose-600',
  'bg-indigo-50 text-indigo-600',
  'bg-teal-50 text-teal-600',
  'bg-pink-50 text-pink-600',
];

export const normaliseUrl = (url) =>
  String(url || '')
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
    .toLowerCase();

const mapSub = (children) =>
  (children || []).map((s) => ({
    label: s.title,
    to: s.url,
    target: s.target,
    icon: s.icon ? <MenuIcon name={s.icon} size={14} /> : null,
  }));

function fromTree(allItems) {
  const groups = {};

  // Level 1 entries that have no sub menus of their own are not categories.
  // While the admin is still restructuring, they are collected in "More"
  // instead of each becoming an empty category.
  const list = allItems.filter((c) => c.children && c.children.length > 0);
  const loose = allItems.filter((c) => !c.children || c.children.length === 0);
  if (loose.length > 0) {
    const seen = new Set();
    const looseItems = [];
    loose.forEach((c, i) => {
      const key = `${normaliseUrl(c.url)}|${String(c.title).trim().toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      looseItems.push({
        title: c.title, url: c.url, target: c.target, icon: c.icon, children: [],
      });
    });
    list.push({ id: 'more', title: 'More', url: '#', icon: 'briefcase', children: looseItems });
  }

  list.forEach((cat) => {
    let key = cat.title;
    for (let n = 2; groups[key]; n += 1) key = `${cat.title} ${n}`;

    const items = (cat.children || []).map((c, i) => ({
      label: c.title,
      to: c.url,
      target: c.target,
      icon: <MenuIcon name={c.icon} size={16} />,
      color: PALETTE[i % PALETTE.length],
      sub: mapSub(c.children),
    }));

    groups[key] = {
      to: cat.url || '#',
      target: cat.target,
      icon: <MenuIcon name={cat.icon} size={18} />,
      sections: [{ title: cat.title, items }],
    };
  });

  return groups;
}

function groupByLegacy(list, legacy) {
  const index = new Map();
  Object.entries(legacy).forEach(([category, cat]) => {
    cat.sections.forEach((section) =>
      section.items.forEach((item) => {
        const key = normaliseUrl(item.to);
        if (!index.has(key)) index.set(key, { category, item });
      })
    );
  });

  const groups = {};
  const seen = new Set();

  list.forEach((child) => {
    // A link that is listed twice with the same URL and title shows once.
    const dupKey = `${normaliseUrl(child.url)}|${String(child.title).trim().toLowerCase()}`;
    if (seen.has(dupKey)) return;
    seen.add(dupKey);

    const hit = index.get(normaliseUrl(child.url));
    const category = hit ? hit.category : 'More';

    if (!groups[category]) {
      const base = legacy[category];
      groups[category] = {
        to: base?.to ?? child.url,
        icon: base?.icon ?? <Briefcase size={18} />,
        sections: [{ title: category, items: [] }],
      };
    }

    groups[category].sections[0].items.push({
      label: child.title,
      to: child.url,
      target: child.target,
      icon: child.icon ? <MenuIcon name={child.icon} size={16} /> : hit?.item.icon ?? <Briefcase size={16} />,
      color: hit?.item.color ?? 'bg-slate-100 text-slate-600',
      desc: hit?.item.desc,
      sub: [],
    });
  });

  // Built-in category order first, new categories last.
  const ordered = {};
  Object.keys(legacy).forEach((k) => { if (groups[k]) ordered[k] = groups[k]; });
  Object.keys(groups).forEach((k) => { if (!ordered[k]) ordered[k] = groups[k]; });
  return ordered;
}

export function buildMenuGroups(children, legacy = {}, label = 'All') {
  const list = (Array.isArray(children) ? children : []).filter((c) => c && c.title);

  if (list.length === 0) return legacy;

  // Level 1 categories exist: show exactly what the admin built.
  if (list.some((c) => c.children && c.children.length > 0)) return fromTree(list);

  // Flat list: keep the familiar categories when we have them.
  if (Object.keys(legacy).length > 0) return groupByLegacy(list, legacy);

  return {
    [label]: {
      to: '#',
      icon: <Briefcase size={18} />,
      sections: [
        {
          title: label,
          items: list.map((c, i) => ({
            label: c.title,
            to: c.url,
            target: c.target,
            icon: <MenuIcon name={c.icon} size={16} />,
            color: PALETTE[i % PALETTE.length],
            sub: [],
          })),
        },
      ],
    },
  };
}
