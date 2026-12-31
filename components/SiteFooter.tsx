import Link from 'next/link';
import { Lock } from 'lucide-react';
import { TOOL_LIST } from '@/lib/tools';
import { SITE } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[#E5E7EB] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 text-[#111827]">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#1D4ED8] text-xs font-bold text-white">
                PB
              </span>
              <span className="text-base font-semibold tracking-tight">{SITE.name}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#4B5563]">
              A quiet collection of everyday image tools built to run locally inside your web
              browser. No accounts, no file uploads, and no server storage.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
              <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
              100% client-side processing — your files never leave your device.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-[#111827] uppercase">
              Image Tools
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {TOOL_LIST.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="text-[#4B5563] hover:text-[#1D4ED8]"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-[#111827] uppercase">
              Information
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/" className="text-[#4B5563] hover:text-[#1D4ED8]">
                  All Tools
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#4B5563] hover:text-[#1D4ED8]">
                  About &amp; Local Processing
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-[#4B5563] hover:text-[#1D4ED8]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[#4B5563] hover:text-[#1D4ED8]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E5E7EB] pt-6 text-xs text-[#4B5563] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {SITE.name}. Built for fast, private image workflows.</p>
          <p>Static web application — zero tracking pixels.</p>
        </div>
      </div>
    </footer>
  );
}
