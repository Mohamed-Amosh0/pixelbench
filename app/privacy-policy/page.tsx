import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { SITE } from '@/lib/site';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy — Local Browser Processing | PixelBench',
  description:
    'PixelBench processes all images locally in your browser. We never upload, store, or inspect your files. Read our clear, plain-English privacy policy.',
  path: '/privacy-policy',
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy-policy' },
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
            <li aria-current="page" className="font-medium text-[#111827]">Privacy Policy</li>
          </ol>
        </nav>

        <article className="rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-10">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#4B5563]">Last updated: {SITE.lastUpdated}</p>

          <p className="mt-5 text-base leading-relaxed text-[#4B5563]">
            The short version: <strong className="text-[#111827]">PixelBench does not upload, store, or see your images.</strong>{' '}
            Every tool on this website runs locally inside your browser.
          </p>

          <section className="mt-8 space-y-2.5">
            <h2 className="text-lg font-semibold text-[#111827]">1. Your Files Stay on Your Device</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              When you select or drag images into any PixelBench tool (compress, resize, convert,
              crop, image to PDF, or EXIF removal), the files are processed in your browser&apos;s
              local memory using client-side JavaScript and HTML5 Canvas APIs. We operate no backend
              storage server for user images, and your files are never transmitted over the network.
              When you close or refresh the tab, temporary browser memory is released immediately.
            </p>
          </section>

          <section className="mt-8 space-y-2.5">
            <h2 className="text-lg font-semibold text-[#111827]">2. No Accounts or Personal Profiles</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              PixelBench does not require registration, login, or an email address to use any tool.
              We do not collect names, billing information, or user profiles.
            </p>
          </section>

          <section className="mt-8 space-y-2.5">
            <h2 className="text-lg font-semibold text-[#111827]">3. Sample Photos &amp; Static Hosting</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              If you click &ldquo;Try with a sample photo&rdquo;, your browser fetches a public
              sample photograph from Unsplash so you can test the tool. Standard web hosting logs
              (such as page URL and timestamp) may be recorded by our static hosting provider to
              deliver the website reliably and prevent abuse.
            </p>
          </section>

          <section className="mt-8 space-y-2.5">
            <h2 className="text-lg font-semibold text-[#111827]">4. Future Advertising &amp; Cookies</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              To keep PixelBench free, we may display non-intrusive advertisements in the future. If
              advertising partners are enabled, we will update this policy with clear information
              about any cookies or consent choices before those scripts are loaded. Even if ads are
              shown, your image files will always remain 100% local to your browser.
            </p>
          </section>

          <section className="mt-8 space-y-2.5">
            <h2 className="text-lg font-semibold text-[#111827]">5. Contact</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              If you have any questions about privacy or how PixelBench works, reach out via our{' '}
              <Link href="/contact" className="font-medium text-[#1D4ED8] hover:underline">
                Contact page
              </Link>{' '}
              or email{' '}
              <a href={`mailto:${SITE.email}`} className="font-medium text-[#1D4ED8] hover:underline">
                {SITE.email}
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
