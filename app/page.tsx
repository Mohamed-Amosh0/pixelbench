import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Cpu, Lock, Zap } from 'lucide-react';
import { TOOL_LIST } from '@/lib/tools';
import { buildPageMetadata, buildWebsiteJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ToolIcon } from '@/components/ToolIcon';
import { ComparisonGuide } from '@/components/ComparisonGuide';
import {
  AdsterraNativeBanner,
  AdsterraRectangleBanner,
  AdsterraTopBanner,
} from '@/components/Ads';

export const metadata: Metadata = buildPageMetadata({
  title: 'PixelBench — Free Browser Image Tools (No Uploads)',
  description:
    'Compress, resize, convert, crop, combine images to PDF, and remove EXIF data right in your browser. Free, fast, and 100% private with no server uploads.',
  path: '/',
  keywords: [
    'online image tools',
    'compress image',
    'image to pdf',
    'resize image',
    'convert image',
    'crop image',
    'remove exif',
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildWebsiteJsonLd()} />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Top Responsive Ad Slot (728x90 Desktop / 320x50 Mobile) */}
        <div className="mb-6">
          <AdsterraTopBanner />
        </div>

        {/* Hero */}
        <section className="max-w-3xl">
          <p className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563]">
            <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
            <span>Zero server uploads · Runs locally in your browser</span>
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
            Everyday image tools that respect your privacy.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B5563] sm:text-lg">
            Compress photos, convert formats, resize for social media, crop with pixel precision,
            assemble PDFs, and strip hidden EXIF location data. Every tool runs on your own device —
            no accounts, no watermarks, and no files sent to a server.
          </p>
        </section>

        {/* Tool Directory Grid */}
        <section aria-labelledby="tools-directory-heading" className="mt-10">
          <h2 id="tools-directory-heading" className="sr-only">
            Available Image Tools
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_LIST.map((tool) => (
              <Link
                key={tool.slug}
                href={`/${tool.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#1D4ED8]"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                    <ToolIcon name={tool.icon} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#111827] group-hover:text-[#1D4ED8]">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                    {tool.cardText}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8]">
                  <span>Open {tool.name}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Middle Ad Slot: Native Banner */}
        <aside
          aria-label="Advertisement"
          data-ad-slot="home-native-banner"
          className="mt-10"
        >
          <AdsterraNativeBanner />
        </aside>

        {/* Why Local Browser Processing */}
        <section
          aria-labelledby="why-local-heading"
          className="mt-16 rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8"
        >
          <h2 id="why-local-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
            Why PixelBench runs in your browser
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#111827]">Private by architecture</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                Receipts, IDs, client photography, and personal snapshots stay in your browser
                memory. Nothing is transmitted to an external server or cloud bucket.
              </p>
            </div>

            <div>
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                <Zap className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#111827]">No upload wait times</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                Even a folder of 20 MB camera photos starts processing immediately because there is
                no upload queue or download bottleneck.
              </p>
            </div>

            <div>
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                <Cpu className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#111827]">Standard web APIs</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">
                Built on the HTML5 Canvas API, Web Workers, and proven open-source libraries so
                every tool works reliably on desktop and mobile.
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#E5E7EB] pt-4 text-sm">
            <Link href="/about" className="font-medium text-[#1D4ED8] hover:underline">
              Read how local browser processing works →
            </Link>
          </div>
        </section>

        {/* Lower Ad Slot: 300x250 Display Rectangle */}
        <AdsterraRectangleBanner />

        {/* Visual Quality Guide with Real Photography */}
        <ComparisonGuide />
      </div>
    </>
  );
}
