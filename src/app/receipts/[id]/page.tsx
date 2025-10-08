import ReceiptReview from '@/components/receipts/ReceiptReview';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next 15: params is a Promise
  return <ReceiptReview id={id} />;
}
