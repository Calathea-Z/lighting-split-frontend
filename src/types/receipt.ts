// src/types/receipt.ts

export type ReceiptStatus = 'PendingParse' | 'Parsed' | 'Success' | 'Partial' | 'Failed';

export type ReceiptItem = {
  id: string;
  receiptId: string;
  label: string;
  unit?: string | null;
  category?: string | null;
  notes?: string | null;
  position: number;
  qty: number;
  unitPrice: number;
  discount?: number | null;
  tax?: number | null;
  lineSubtotal: number;
  lineTotal: number;
  version: number;
  isSystemGenerated: boolean;
};

export type ReceiptSummary = {
  id: string;
  status: ReceiptStatus;
  subTotal?: number | null;
  tax?: number | null;
  tip?: number | null;
  total?: number | null;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
  needsReview: boolean;
  // optional computed fields that show up in detail DTO
  computedItemsSubtotal?: number | null;
  baselineSubtotal?: number | null;
  discrepancy?: number | null;
  reason?: string | null;
};

// Full receipt detail (includes items)
export type ReceiptDetail = ReceiptSummary & {
  items: ReceiptItem[];
};
