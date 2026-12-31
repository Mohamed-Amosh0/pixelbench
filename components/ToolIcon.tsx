import {
  Crop,
  FileText,
  Minimize2,
  RefreshCw,
  Scaling,
  ShieldCheck,
} from 'lucide-react';
import type { IconName } from '@/lib/tools';

export function ToolIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: IconName;
  className?: string;
}) {
  switch (name) {
    case 'minimize':
      return <Minimize2 className={className} aria-hidden="true" />;
    case 'file':
      return <FileText className={className} aria-hidden="true" />;
    case 'scaling':
      return <Scaling className={className} aria-hidden="true" />;
    case 'refresh':
      return <RefreshCw className={className} aria-hidden="true" />;
    case 'crop':
      return <Crop className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}
