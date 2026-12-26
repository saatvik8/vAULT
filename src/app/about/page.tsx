import type { Metadata } from 'next';
import { AboutPage } from '@/client/views/About';
import { GITHUB_REPO, snapshotCard } from '@/lib/sources/github';
import { SEED_TOOLS } from '@/lib/sources/tools-seed';

export const metadata: Metadata = { title: 'About', description: 'What vAult is, how it works, and who makes it.' };

export default function Page() {
  return <AboutPage saved={snapshotCard()} repo={GITHUB_REPO} toolCount={SEED_TOOLS.length} />;
}
