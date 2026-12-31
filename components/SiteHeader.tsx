'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { TOOL_LIST } from '@/lib/tools';
import { SITE } from '@/lib/site';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-[#FFFFFF]/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#111827] hover:opacity-90"
          aria-label={`${SITE.name} home`}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1D4ED8] text-sm font-bold tracking-tight text-white">
            PB
          </span>
          <span className="text-lg font-semibold tracking-tight">{SITE.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {TOOL_LIST.map((tool) => {
            const href = `/${tool.slug}`;
            const active = pathname === href;
            return (
              <Link
                key={tool.slug}
                href={href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]'
                }`}
              >
                {tool.name}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/about"
            className="text-sm font-medium text-[#4B5563] hover:text-[#111827]"
          >
            How it works
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F8F9FA] lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E5E7EB] bg-white px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {TOOL_LIST.map((tool) => {
              const href = `/${tool.slug}`;
              const active = pathname === href;
              return (
                <li key={tool.slug}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-md px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#111827] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    {tool.name}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 border-t border-[#E5E7EB] pt-2">
              <div className="flex gap-4 px-3 py-1.5 text-sm text-[#4B5563]">
                <Link href="/about" onClick={() => setOpen(false)} className="hover:text-[#111827]">
                  About
                </Link>
                <Link href="/privacy-policy" onClick={() => setOpen(false)} className="hover:text-[#111827]">
                  Privacy
                </Link>
                <Link href="/contact" onClick={() => setOpen(false)} className="hover:text-[#111827]">
                  Contact
                </Link>
              </div>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
