'use client';

import { useEffect } from 'react';

/**
 * Makes Bootstrap-style accordions and collapses inside CMS HTML work.
 *
 * Page bodies come from the admin as plain HTML (dangerouslySetInnerHTML), so
 * the React onClick handlers the original components had are gone and the
 * site does not load Bootstrap's JavaScript. One delegated click listener
 * toggles them instead. It works with or without data-bs-* attributes:
 *
 *   <div class="accordion">
 *     <div class="accordion-item">
 *       <h2 class="accordion-header"><button class="accordion-button collapsed">Q</button></h2>
 *       <div class="accordion-collapse collapse"><div class="accordion-body">A</div></div>
 *     </div>
 *   </div>
 *
 * Only content inside .cms-page-content / .blog-content is handled, so React
 * components with their own handlers (FAQItem…) are not toggled twice.
 */
const SCOPE = '.cms-page-content, .blog-content';
const TRIGGER = '.accordion-button, [data-bs-toggle="collapse"], [data-toggle="collapse"]';

function findPanel(trigger) {
  const target = trigger.getAttribute('data-bs-target') || trigger.getAttribute('data-target')
    || (trigger.getAttribute('href') || '').trim();

  if (target && target.startsWith('#') && target.length > 1) {
    try {
      const byId = document.querySelector(target);
      if (byId) return byId;
    } catch {
      // Invalid selector: fall through to the structural lookup.
    }
  }

  const item = trigger.closest('.accordion-item');
  if (item) return item.querySelector('.accordion-collapse, .collapse');

  const header = trigger.closest('.accordion-header') || trigger;
  const next = header.nextElementSibling;
  return next && next.classList.contains('collapse') ? next : null;
}

function triggersFor(panel) {
  const triggers = new Set();
  const item = panel.closest('.accordion-item');
  if (item) item.querySelectorAll('.accordion-button').forEach((el) => triggers.add(el));
  if (panel.id) {
    document.querySelectorAll(`[data-bs-target="#${CSS.escape(panel.id)}"], [href="#${CSS.escape(panel.id)}"]`)
      .forEach((el) => triggers.add(el));
  }
  return triggers;
}

function setOpen(panel, open) {
  panel.classList.toggle('show', open);
  triggersFor(panel).forEach((trigger) => {
    trigger.classList.toggle('collapsed', !open);
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

export default function CmsInteractions() {
  useEffect(() => {
    const onClick = (event) => {
      const trigger = event.target.closest?.(TRIGGER);
      if (!trigger || !trigger.closest(SCOPE)) return;

      const panel = findPanel(trigger);
      if (!panel) return;

      event.preventDefault();
      const opening = !panel.classList.contains('show');

      // Like Bootstrap with data-bs-parent: one open item per accordion.
      const parentSelector = panel.getAttribute('data-bs-parent');
      const group = (parentSelector && document.querySelector(parentSelector)) || panel.closest('.accordion');
      if (opening && group && !group.hasAttribute('data-always-open')) {
        group.querySelectorAll('.accordion-collapse.show, .collapse.show').forEach((other) => {
          if (other !== panel && other.closest('.accordion') === group) setOpen(other, false);
        });
      }

      setOpen(panel, opening);
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
