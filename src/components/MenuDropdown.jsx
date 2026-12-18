"use client";
import React from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import MenuIcon from './MenuIcon';

const linkProps = (target) =>
  target === '_blank' ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/** Level 1 / 2 / 3 links of a simple dropdown, each level indented under its parent. */
export const NestedLinks = ({ items, depth = 0 }) => (
  <ul className={`list-none m-0 p-0 ${depth > 0 ? 'ml-5 pl-3 border-l border-slate-100' : ''}`}>
    {items.map((item, i) => (
      <li key={`${item.url}-${i}`}>
        <Link
          href={item.url}
          {...linkProps(item.target)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg no-underline hover:bg-orange-50 hover:text-[#d2601a] transition-colors ${
            depth === 0 ? 'text-sm text-slate-600' : 'text-[13px] text-slate-500'
          }`}
        >
          {item.icon && <MenuIcon name={item.icon} size={depth === 0 ? 16 : 14} fallback={false} />}
          {item.title}
        </Link>
        {item.children && item.children.length > 0 && <NestedLinks items={item.children} depth={depth + 1} />}
      </li>
    ))}
  </ul>
);

/** Top-level item that opens a plain dropdown (used for Packages and any other item with sub items). */
const MenuDropdown = ({ title, items }) => (
  <li className="relative group">
    <button className="nav-link flex items-center gap-1 px-4 py-2 text-slate-600 font-medium bg-transparent border-0 appearance-none cursor-pointer focus:outline-none hover:text-[#d2601a] transition-colors">
      {title} <ChevronDown size={14} />
    </button>
    <div className="absolute left-0 top-full hidden group-hover:block bg-white border border-slate-100 rounded-xl shadow-xl p-2 w-72 max-h-[70vh] overflow-y-auto z-50">
      <NestedLinks items={items} />
    </div>
  </li>
);

export default MenuDropdown;
