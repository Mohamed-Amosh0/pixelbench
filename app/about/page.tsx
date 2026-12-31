import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { TOOL_LIST } from '@/lib/tools';

export const metadata: Metadata = buildPageMetadata({
  title: 'About PixelBench — How Local Browser Processing Works',
  description:
    'Learn how PixelBench processes images locally inside your browser using HTML5 Canvas, Web Workers, and client-side libraries with zero server uploads.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex items-center gap-1.5 text-sm text-[#4B5563]">
            <li>
              <Link href="/" className="hover:text-[#1D4ED8]">Home</Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
            </li>
            <li aria-current="page" className="font-medium text-[#111827]">About</li>
          </ol>
        </nav>

        <article className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            About PixelBench &amp; Local Browser Processing
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
            PixelBench is a small, fast set of image utilities built around one simple idea: you
            should not have to upload personal photos or sensitive documents to an unknown server
            just to shrink a file or convert a WebP to JPG.
          </p>

          <section className="mt-8 space-y-3">
            <h2 className="text-lg font-semibold text-[#111827]">How your browser does the work</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              Modern web browsers already contain fast, battle-tested image decoders and encoders.
              When you drop a file into PixelBench, the browser reads it into temporary local memory
              using the File API. From there:
            </p>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#4B5563]">
              <li>
                <strong className="text-[#111827]">Compression, resizing, conversion, and cropping</strong>{' '}
                run through the HTML5 Canvas API and Web Workers so the interface stays responsive
                even on large camera photos.
              </li>
              <li>
                <strong className="text-[#111827]">PDF creation</strong> uses the client-side jsPDF
                library to lay out pages, margins, and orientations directly on your device.
              </li>
              <li>
                <strong className="text-[#111827]">EXIF inspection and removal</strong> reads the
                raw binary headers of JPG, PNG, and WebP files locally, stripping metadata segments
                losslessly wherever possible.
              </li>
              <li>
                <strong className="text-[#111827]">Bulk ZIP downloads</strong> are packaged in
                memory with JSZip and saved straight to your downloads folder.
              </li>
            </ul>
          </section>

          <section className="mt-8 space-y-3">
            <h2 className="text-lg font-semibold text-[#111827]">You can verify it yourself</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              Open your browser&apos;s Network tab in Developer Tools while compressing or converting
              a photo. You will see zero upload requests — once a tool page has loaded, it even
              works if you disconnect from the internet.
            </p>
          </section>

          <section className="mt-8 border-t border-[#E5E7EB] pt-6">
            <h2 className="text-base font-semibold text-[#111827]">Explore the tools</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOOL_LIST.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="rounded-md border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1.5 text-sm font-medium text-[#111827] hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                >
                  {tool.name}
                </Link>
              ))}
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
