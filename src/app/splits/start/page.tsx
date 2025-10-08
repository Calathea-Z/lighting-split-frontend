import SplitStart from '../../../components/splits/SplitStart';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ receiptId?: string }>;
}) {
  const { receiptId } = await searchParams;
  if (!receiptId) return <div className="p-4 text-red-500">Missing receiptId</div>;
  return <SplitStart receiptId={receiptId} />;
}
