import type { Metadata } from 'next';
import { TOOLS } from '@/lib/tools';
import { buildPageMetadata, buildToolJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ToolPageShell } from '@/components/ToolPageShell';
import { ResizeImageTool } from '@/components/tools/ResizeImageTool';

const tool = TOOLS['resize-image'];

export const metadata: Metadata = buildPageMetadata({
  title: tool.title,
  description: tool.description,
  path: `/${tool.slug}`,
  keywords: tool.keywords,
});

export default function ResizeImagePage() {
  return (
    <>
      <JsonLd data={buildToolJsonLd(tool)} />
      <ToolPageShell tool={tool}>
        <ResizeImageTool />
      </ToolPageShell>
    </>
  );
}
