import { ArrowRight } from 'lucide-react';

const EXAMPLES = [
  {
    title: 'Hardware & Fine Detail Photography',
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    alt: 'Close-up photograph of circuit board components showing fine metallic details after compression',
    originalSize: '2.4 MB',
    compressedSize: '310 KB',
    saving: '87% smaller',
    note: 'Fine edges and metallic highlights stay sharp at 75% quality while removing redundant pixel data.',
  },
  {
    title: 'Portrait & Skin Tone Preservation',
    src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80',
    alt: 'Natural light portrait photograph demonstrating smooth skin tone preservation after compression',
    originalSize: '1.8 MB',
    compressedSize: '245 KB',
    saving: '86% smaller',
    note: 'Smooth tonal gradients and soft background blur compress cleanly without banding or harsh artifacts.',
  },
];

export function ComparisonGuide() {
  return (
    <section aria-labelledby="visual-guide-heading" className="mt-14">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 id="visual-guide-heading" className="text-xl font-semibold tracking-tight text-[#111827]">
            Visual Quality &amp; File Size Comparison
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Real photography processed with standard web quality settings (75% quality, sRGB preserved).
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        {EXAMPLES.map((item) => (
          <figure
            key={item.title}
            className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]">
              <img
                src={item.src}
                alt={item.alt}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white/95 px-2.5 py-1 text-xs font-medium text-[#111827]">
                <span className="text-[#4B5563] line-through">{item.originalSize}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                <span className="font-semibold text-[#111827]">{item.compressedSize}</span>
                <span className="ml-1 rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                  {item.saving}
                </span>
              </div>
            </div>
            <figcaption className="p-4">
              <h3 className="text-sm font-semibold text-[#111827]">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">{item.note}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
