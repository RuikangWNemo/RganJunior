import { FileText } from 'lucide-react';
import type { ActivityDocument } from '@/content/recentActivities';
import { useLanguage } from '@/contexts/LanguageContext';
import { pickLocalized } from '@/lib/brand';

export default function ActivityDocumentLink({ document }: { document: ActivityDocument }) {
  const { lang } = useLanguage();

  return (
    <a href={document.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline">
      <FileText className="size-4 shrink-0" aria-hidden="true" />
      {pickLocalized(document.label, lang)}
    </a>
  );
}
