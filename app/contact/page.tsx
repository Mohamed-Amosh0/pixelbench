import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact PixelBench — Feedback, Bug Reports & Questions',
  description:
    'Get in touch with the PixelBench team for bug reports, feature suggestions, or privacy questions about our local browser image tools.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex items-center gap-1.5 text-sm text-[#4B5563]">
            <li>
              <Link href="/" className="hover:text-[#1D4ED8]">Home</Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
            </li>
            <li aria-current="page" className="font-medium text-[#111827]">Contact</li>
          </ol>
        </nav>

        <section className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Contact PixelBench
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
            Found a browser quirk, have a suggestion for a new image utility, or have a question
            about how local processing works? Send us a note — we read every message.
          </p>

          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}
