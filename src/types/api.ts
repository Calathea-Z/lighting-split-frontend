// API DTOs and request/response types

export type CreateReceiptItemDto = {
  label: string;
  qty: number;
  unitPrice: number;
  position?: number;
  unit?: string | null;
  category?: string | null;
  notes?: string | null;
};

export type UpdateReceiptItemDto = {
  label: string;
  qty: number;
  unitPrice: number;
  position: number;
  version: number; // required by backend for concurrency
  unit?: string | null;
  category?: string | null;
  notes?: string | null;
};

export type UpdateTotalsRequest = {
  subTotal?: number | null;
  tax?: number | null;
  tip?: number | null;
  total?: number | null;
};

// Split-related types
export type CreateSplitRequest = {
  receiptId: string;
  name?: string;
};

export type AddParticipantRequest = {
  displayName: string;
  sortOrder?: number;
};

export type SplitClaim = {
  receiptItemId: string;
  participantId: string;
  qtyShare: number;
};

export type UpsertClaimsRequest = {
  claims: SplitClaim[];
};

export type SplitPreview = {
  participants: {
    participantId: string;
    displayName: string;
    total: number;
  }[];
  subTotal: number;
  tax: number | null;
  tip: number | null;
  total: number;
};

export type FinalizeSplitResponse = {
  splitId: string;
  shareCode: string;
  shareUrl: string;
  participants: {
    participantId: string;
    displayName: string;
    total: number;
    isPaid: boolean;
    paymentLinks: {
      platform: string;
      url: string;
      label?: string;
    }[];
  }[];
};

export type RotateShareResponse = {
  shareCode: string;
  shareUrl: string;
};

export type SplitSummary = {
  id: string;
  name: string;
  receiptId: string;
  isFinalized: boolean;
  hasShareCode: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PaymentStatus =
  | 'Unpaid'
  | 'Paid'
  | 'PartiallyPaid'
  | 'Refunded'
  | 'Disputed'
  | 'SelfReported'
  | 'Verified';

export type UpdatePaymentStatusRequest = {
  status: PaymentStatus;
  source?: string;
  note?: string;
  correlationId?: string;
};

export type SelfReportPaymentRequest = {
  token: string;
  note?: string;
};

export type VerifyPaymentRequest = {
  note?: string;
};

export type RevertPaymentRequest = {
  note?: string;
};
