"use client";
import React, { useState } from 'react';
import Link from 'next/link';

const linkProps = (target) =>
  target === '_blank' ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/**
 * Shared mega-menu panel: categories (Level 1) on the left, their links
 * (Level 2) in a grid on the right, and Level 3 links under each Level 2 link.
 * `groups` comes from buildMenuGroups().
 */
const MegaMenuPanel = ({ label, groups }) => {
  const keys = Object.keys(groups || {});
  const [activeCategory, setActiveCategory] = useState(keys[0]);

  if (keys.length === 0) return null;

  const current = groups[activeCategory] ? activeCategory : keys[0];
  const active = groups[current];
  const items = active.sections.flatMap((section) => section.items);

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 w-[930px] max-w-[calc(100vw-2rem)] z-50">
      <div className="w-full menu-enter bg-white border border-slate-100 rounded-2xl shadow-2xl shadow-slate-300/40 flex overflow-hidden">
        {/* Sidebar: Level 1 */}
        <div className="w-[32%] shrink-0 bg-slate-50/70 border-r border-slate-100 flex flex-col">
          <div className="p-5 pb-3">
            <p className="m-0 text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
          </div>
          <div className="px-3 pb-4 flex flex-col gap-1 max-h-[70vh] overflow-y-auto">
            {keys.map((category) => (
              <Link
                key={category}
                href={groups[category].to}
                {...linkProps(groups[category].target)}
                onMouseEnter={() => setActiveCategory(category)}
                className={`relative w-full flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all duration-200 ease-in-out rounded-lg border-0 no-underline ${
                  current === category
                    ? 'bg-white text-orange-600 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.12)]'
                    : 'text-slate-500 hover:bg-white/70 hover:text-slate-900'
                }`}
              >
                {current === category && (
                  <div className="absolute left-0 top-2 bottom-2 w-[3px] bg-orange-500 rounded-r-full" />
                )}
                {React.cloneElement(groups[category].icon, {
                  className: `shrink-0 ${current === category ? 'text-orange-600' : 'text-slate-400'}`,
                })}
                <span className="min-w-0 leading-snug">{category}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Content: Level 2 + Level 3 */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                {React.cloneElement(active.icon, { size: 18 })}
              </span>
              <span className="text-base font-bold text-slate-800">{current}</span>
            </div>
            <Link
              href={active.to}
              className="text-xs font-semibold text-orange-600 hover:text-[#243d45] no-underline transition-colors"
            >
              View all →
            </Link>
          </div>

          <div className="p-5 grid grid-cols-2 gap-x-4 gap-y-1 max-h-[60vh] overflow-y-auto content-start">
            {items.map((item, i) => (
              <div key={`${item.to}-${i}`} className="rounded-lg hover:bg-slate-50 transition-colors duration-200">
                <Link
                  href={item.to}
                  {...linkProps(item.target)}
                  className="group flex items-center gap-3 p-2.5 no-underline"
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.color} transition-transform duration-200 group-hover:scale-110`}>
                    {item.icon}
                  </span>
                  <span className="min-w-0 leading-snug">
                    <span className="block text-[13px] font-semibold text-slate-700 group-hover:text-slate-900 transition-colors duration-200">
                      {item.label}
                    </span>
                    {item.desc && <span className="block text-[11px] text-slate-400 truncate">{item.desc}</span>}
                  </span>
                </Link>

                {item.sub && item.sub.length > 0 && (
                  <ul className="list-none m-0 pl-[3.4rem] pr-2 pb-2 flex flex-col gap-0.5">
                    {item.sub.map((sub, j) => (
                      <li key={`${sub.to}-${j}`}>
                        <Link
                          href={sub.to}
                          {...linkProps(sub.target)}
                          className="flex items-center gap-1.5 py-0.5 text-[12px] text-slate-500 no-underline hover:text-orange-600 transition-colors"
                        >
                          {sub.icon}
                          {sub.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {items.length === 0 && (
              <p className="col-span-2 m-0 text-sm text-slate-400">No links in this section yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MegaMenuPanel;
