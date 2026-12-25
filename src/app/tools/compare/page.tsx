import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageFallback } from '@/client/components/Shell';
import { ComparePage } from '@/client/views/Compare';
import { SEED_TOOLS } from '@/lib/sources/tools-seed';

export const metadata: Metadata = { title: 'Compare tools' };

export default function Page() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ComparePage all={SEED_TOOLS} />
    </Suspense>
  );
}
