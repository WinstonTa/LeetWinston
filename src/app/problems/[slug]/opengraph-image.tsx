import { notFound } from 'next/navigation';
import { getProblem, getSlugs } from '@/lib/index-data';
import { OG_SIZE, ogCard } from '@/lib/og';
import { staticParams } from '@/lib/static-params';

export const alt = 'A solved LeetCode problem and its takeaway';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return staticParams(await getSlugs());
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const data = await getProblem((await params).slug);
  if (!data) notFound();
  const { problem } = data;
  const title = `${problem.frontendId}. ${problem.title}`;
  return problem.notes?.takeaway ? ogCard(problem.notes.takeaway, title) : ogCard(title, problem.difficulty);
}
