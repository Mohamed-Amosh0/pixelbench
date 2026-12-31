import Link from 'next/link';
import { ArrowRight, ChevronRight, Lock } from 'lucide-react';
import { TOOLS, type ToolContent } from '@/lib/tools';
import { ToolIcon } from './ToolIcon';
import { ComparisonGuide } from './ComparisonGuide';
import {
  AdsterraNativeBanner,
  AdsterraRectangleBanner,
  AdsterraTopBanner,
} from './Ads';

interface ToolPageShellProps {
  tool: ToolContent;
  showComparison?: boolean;
  children: React.ReactNode;
}

export function ToolPageShell({
  tool,
  showComparison = false,
  children,
}: ToolPageShellProps) {
  const relatedTools = tool.related.map((slug) => TOOLS[slug]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[#4B5563]">
          <li>
            <Link href="/" className="hover:text-[#1D4ED8]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
          </li>
          <li aria-current="page" className="font-medium text-[#111827]">
            {tool.name}
          </li>
        </ol>
      </nav>

      {/* Page Header */}
      <header className="max-w-3xl">
        <div className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563]">
          <Lock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
          <span>Runs locally in your browser — no file uploads</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
          {tool.h1}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4B5563]">{tool.intro}</p>
      </header>

      {/* Top Responsive Ad Slot (728x90 Desktop / 320x50 Mobile) */}
      <div className="mt-6">
        <AdsterraTopBanner />
      </div>

      {/* Main Interactive Tool Workspace */}
      <section
        aria-label={`${tool.name} workspace`}
        className="mt-4 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-6"
      >
        {children}
      </section>

      {/* Middle Ad Slot: Native Banner directly below Tool Workspace */}
      <aside
        aria-label="Advertisement"
        data-ad-slot={`${tool.slug}-below-tool`}
        className="mt-8"
      >
        <AdsterraNativeBanner />
      </aside>

      {/* How it works */}
      <section aria-labelledby="how-it-works-heading" className="mt-14">
        <h2 id="how-it-works-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
          How to use {tool.name}
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tool.steps.map((step, idx) => (
            <li
              key={step.title}
              className="rounded-lg border border-[#E5E7EB] bg-white p-4"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D4ED8]">
                {idx + 1}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#111827]">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Key Features */}
      <section aria-labelledby="features-heading" className="mt-14">
        <h2 id="features-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
          Built for speed and privacy
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {tool.features.map((feat) => (
            <div
              key={feat.title}
              className="rounded-lg border border-[#E5E7EB] bg-white p-5"
            >
              <h3 className="text-sm font-semibold text-[#111827]">{feat.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5563]">{feat.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Optional Visual Comparison */}
      {showComparison && <ComparisonGuide />}

      {/* Editorial Guide Article */}
      <article className="mt-14 rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8">
        <div className="max-w-3xl space-y-6">
          {tool.guide.map((block) => (
            <div key={block.heading}>
              <h2 className="text-lg font-semibold tracking-tight text-[#111827]">
                {block.heading}
              </h2>
              <div className="mt-2.5 space-y-3 text-sm leading-relaxed text-[#4B5563]">
                {block.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Lower Ad Slot: 300x250 Display Rectangle between SEO Guide and FAQ */}
      <AdsterraRectangleBanner />

      {/* Visible FAQ matching FAQPage JSON-LD */}
      <section aria-labelledby="faq-heading" className="mt-14">
        <h2 id="faq-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
          Frequently Asked Questions
        </h2>
        <div className="mt-5 divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {tool.faqs.map((faq) => (
            <details key={faq.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#111827] marker:content-none">
                <span>{faq.q}</span>
                <span className="text-lg leading-none text-[#4B5563] transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Related Tools — Internal Linking & Session Retention */}
      <section aria-labelledby="related-tools-heading" className="mt-14">
        <div className="flex items-center justify-between">
          <h2 id="related-tools-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
            More Free Image Tools
          </h2>
          <Link href="/" className="text-sm font-medium text-[#1D4ED8] hover:underline">
            View all tools
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((rel) => (
            <Link
              key={rel.slug}
              href={`/${rel.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[#E5E7EB] bg-white p-4 transition-colors hover:border-[#1D4ED8]"
            >
              <div>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                  <ToolIcon name={rel.icon} className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[#111827] group-hover:text-[#1D4ED8]">
                  {rel.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">{rel.cardText}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8]">
                Open tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
