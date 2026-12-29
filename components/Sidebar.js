'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import CopyButton from './CopyButton';
import { SITE_URL } from '../lib/site';

function isActive(pathname, href) {
  if (href === '/') return pathname === '/' || pathname.startsWith('/skills/');
  if (href === '/packs') return pathname === '/packs' || pathname.startsWith('/p/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandWordmark({ className = '', onClick }) {
  return (
    <Link
      href="/"
      prefetch={false}
      onClick={onClick}
      aria-label="shanshan toolkit home"
      className={`flex items-center gap-[5px] ${className}`}
    >
      <span className="font-pixel text-[19.5px] font-bold leading-[24px] tracking-[-0.2925px] text-white">
        shanshan
      </span>
      <img
        src="/skills/images/pixel-slash.svg"
        alt=""
        width={10}
        height={24}
        className="h-[24px] w-[10px] shrink-0"
      />
      <span
        className="font-doto text-[18px] font-bold leading-[24px] tracking-[-0.36px] text-panel-text"
        style={{ fontVariationSettings: '"ROND" 0' }}
      >
        toolkit
      </span>
    </Link>
  );
}

function itemClass(active) {
  return `flex items-center justify-between rounded-lg px-3 transition-colors ${
    active ? 'bg-panel-hover text-white' : 'text-panel-text hover:bg-panel-hover hover:text-white'
  }`;
}

function Count({ children }) {
  return <span className="text-[13px] tabular-nums text-panel-muted">{children}</span>;
}

function SidebarContent({ pathname, navItems, topics, onNavigate }) {
  return (
    <>
      <nav aria-label="Primary navigation" className="space-y-0.5">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`${itemClass(active)} py-2 text-[15px]`}
            >
              {item.label}
              <Count>{item.count}</Count>
            </Link>
          );
        })}
      </nav>

      <nav aria-label="Topics" className="space-y-0.5">
        <p className="px-3 pb-1 text-[13px] text-panel-muted">Topics</p>
        {topics.map((topic) => {
          const active = pathname === `/topic/${topic.slug}`;
          return (
            <Link
              key={topic.slug}
              href={`/topic/${topic.slug}`}
              prefetch={false}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={`${itemClass(active)} py-[7px] text-[14px]`}
            >
              {topic.title}
              <Count>{topic.count}</Count>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

const EXTERNAL_LINKS = [
  { href: 'https://github.com/shanshan-3/shanshan-toolkit', label: 'GitHub' },
  { href: 'https://agentskills.io', label: 'Skills spec' },
  { href: 'https://shanshan.dev', label: 'shanshan.dev' },
];

function SidebarFooter() {
  const command = `npx skills add ${SITE_URL}`;
  return (
    <div className="space-y-4 pt-6">
      <div className="border-t border-panel-line px-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[14px] text-white">Install everything</p>
          <CopyButton text={command} ariaLabel="Copy command for all skills" variant="inverted-subtle" iconOnly />
        </div>
        <code className="mt-1 block truncate font-mono text-[12px] text-panel-muted" title={command}>{command}</code>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-3 text-[13px]">
        {EXTERNAL_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="py-0.5 text-panel-text transition-colors hover:text-white"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Sidebar({ counts, topics }) {
  const pathname = usePathname() || '/';
  const [drawer, setDrawer] = useState('closed'); // closed | open | closing
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const drawerOpen = drawer === 'open';
  const closeDrawer = () => setDrawer((state) => (state === 'open' ? 'closing' : state));

  const navItems = [
    { href: '/', label: 'Skills', count: counts.skills },
    { href: '/packs', label: 'Packs', count: counts.packs },
    { href: '/resources', label: 'Resources', count: counts.resources },
  ];

  useEffect(() => {
    closeDrawer();
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    function onKeyDown(e) {
      if (e.key === 'Escape') closeDrawer();
      // Zero rects means the drawer is hidden at desktop width; leave Tab alone there.
      if (e.key !== 'Tab' || !dialogRef.current?.getClientRects().length) return;
      const items = dialogRef.current.querySelectorAll('a[href], button');
      const first = items[0];
      const last = items[items.length - 1];
      const inside = dialogRef.current.contains(document.activeElement);
      if (inside && document.activeElement !== (e.shiftKey ? first : last)) return;
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Mobile sticky top bar */}
      <header className="sticky top-0 z-30 -mx-4 mb-1 flex h-14 items-center justify-between bg-panel px-4 text-white sm:-mx-5 sm:px-5 lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setDrawer('open')}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="pressable inline-flex h-9 w-9 items-center justify-center rounded-lg bg-panel-hover text-white"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          </button>
          <BrandWordmark />
        </div>
      </header>

      {/* Mobile slide-over left sidebar (matches desktop sidebar) */}
      {drawer !== 'closed' && (
        <div ref={dialogRef} className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            aria-hidden="true"
            onClick={() => closeDrawer()}
            className={`${drawerOpen ? 'animate-backdrop-in' : 'animate-backdrop-out'} fixed inset-0 bg-black/50`}
          />

          <aside
            id="mobile-nav-drawer"
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && !drawerOpen) setDrawer('closed');
            }}
            className={`${drawerOpen ? 'animate-drawer-in' : 'animate-drawer-out'} relative z-10 flex h-dvh w-[min(272px,82vw)] flex-col justify-between overflow-y-auto bg-panel px-3 py-5 text-white shadow-2xl`}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pl-3">
                <BrandWordmark onClick={() => closeDrawer()} />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => closeDrawer()}
                  aria-label="Close navigation menu"
                  className="pressable inline-flex h-8 w-8 items-center justify-center rounded-lg text-panel-text transition-colors hover:bg-panel-hover hover:text-white"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <SidebarContent
                pathname={pathname}
                navItems={navItems}
                topics={topics}
                onNavigate={() => closeDrawer()}
              />
            </div>

            <SidebarFooter />
          </aside>
        </div>
      )}

      {/* Desktop side panel */}
      <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-[232px] shrink-0 flex-col justify-between overflow-y-auto rounded-[20px] bg-panel px-3 pb-5 pt-7 text-white lg:flex" data-lenis-prevent>
        <div className="space-y-7">
          <BrandWordmark className="px-3" />
          <SidebarContent pathname={pathname} navItems={navItems} topics={topics} />
        </div>

        <SidebarFooter />
      </aside>
    </>
  );
}
