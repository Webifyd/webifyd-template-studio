import { notFound } from 'next/navigation';
import { getTemplate } from '@/templates/_registry';
import { sampleSlotsFor } from '@/templates/_samples';

export default async function DevTemplatePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ slots?: string }>;
}) {
  if (process.env.NODE_ENV === 'production') notFound();

  const { id } = await params;
  const { slots: slotsParam } = await searchParams;
  const tmpl = getTemplate(id);
  if (!tmpl) notFound();

  const slots = slotsParam
    ? JSON.parse(Buffer.from(slotsParam, 'base64url').toString('utf8'))
    : sampleSlotsFor(id);

  const { w, h } = tmpl.meta.dimensions;
  return (
    <div style={{ width: w, height: h, overflow: 'hidden' }} data-testid="template-canvas">
      <tmpl.Template slots={slots} />
    </div>
  );
}
