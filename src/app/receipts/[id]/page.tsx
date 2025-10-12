import ReceiptReview from '@/components/receipts/ReceiptReview';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReceiptReview id={id} />;
}
