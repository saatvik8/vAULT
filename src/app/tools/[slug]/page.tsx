import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolPage } from '@/client/views/Tool';
import { alternatives } from '@/lib/query';
import { SEED_TOOLS, SIGNAL_QUERIES, SIGNALS_DATE } from '@/lib/sources/tools-seed';

type Props = { params: Promise<{ slug: string }> };

const find = async ({ params }: Props) => {
  const { slug } = await params;
  return SEED_TOOLS.find((t) => t.slug === slug);
};

export const generateStaticParams = () => SEED_TOOLS.map((t) => ({ slug: t.slug! }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const tool = await find(props);
  return tool ? { title: tool.name, description: `${tool.tagline} Good for: ${tool.goodFor}` } : { title: 'Not found' };
}

export default async function Page(props: Props) {
  const tool = await find(props);
  if (!tool) notFound();
  return (
    <ToolPage tool={tool} others={alternatives(tool, SEED_TOOLS)} all={SEED_TOOLS} term={SIGNAL_QUERIES.find((q) => q.slug === tool.slug)?.hn ?? null} measured={SIGNALS_DATE} />
  );
}
