import ReceiptEditor from '../../../components/receipts/RecieptEditor';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; // Next 15: params is a Promise
  return <ReceiptEditor id={id} />;
}
