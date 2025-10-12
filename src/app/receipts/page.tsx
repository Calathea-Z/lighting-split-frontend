'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/**
 * Receipts Home Page - Entry point for accessing individual receipts
 */
export default function ReceiptsHome() {
  const [receiptId, setReceiptId] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  /**
   * Handles form submission to navigate to a specific receipt
   * Validates the receipt ID format before navigation
   */
  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const trimmed = receiptId.trim();

    // Validate that an ID was entered
    if (!trimmed) return setErr('Enter a receipt ID (GUID).');

    // Validate ID format - should be a GUID (20+ characters with hyphens and hex)
    if (!/^[0-9a-fA-F-]{20,}$/.test(trimmed)) return setErr("That doesn't look like a valid ID.");

    // Navigate to the receipt detail page
    router.push(`/receipts/${trimmed}`);
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-semibold">Open a Receipt</h1>

      {/* Form for entering receipt ID */}
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          value={receiptId}
          onChange={(e) => setReceiptId(e.target.value)}
          placeholder="Paste receipt ID (e.g., 32455239-a994-4231-a399-89f64e3b5cfa)"
          className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 outline-none focus:ring-2 focus:ring-zinc-600"
        />

        {/* Display validation errors if any */}
        {err && <p className="text-sm text-red-500">{err}</p>}

        {/* Submit button to navigate to receipt */}
        <button
          type="submit"
          className="rounded-xl px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800"
        >
          View Receipt
        </button>
      </form>
    </main>
  );
}
