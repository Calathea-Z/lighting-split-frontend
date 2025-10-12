// src/app/splits/[id]/page.tsx
import SplitSession from '@/components/splits/SplitSession';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SplitSession id={id} />;
}
