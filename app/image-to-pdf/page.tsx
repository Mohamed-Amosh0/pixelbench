import type { Metadata } from 'next';
import { TOOLS } from '@/lib/tools';
import { buildPageMetadata, buildToolJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ImageToPdfTool } from '@/components/tools/ImageToPdfTool';

const tool = TOOLS['image-to-pdf'];

export const metadata: Metadata = buildPageMetadata({
  title: tool.title,
  description: tool.description,
  path: `/${tool.slug}`,
  keywords: tool.keywords,
});

export default function ImageToPdfPage() {
  return (
    <>
      <JsonLd data={buildToolJsonLd(tool)} />
      <ToolPageShell tool={tool}>
        <ImageToPdfTool />
      </ToolPageShell>
    </>
  );
}
