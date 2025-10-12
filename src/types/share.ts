// src/types/share.ts
export type PaymentLink = {
  platform: string; // e.g. "venmo", "cashapp"
  url: string; // fully formed pay URL
  label?: string; // optional display, e.g. "Pay with Venmo"
};

export type ShareParticipant = {
  participantId: string;
  displayName: string;
  total: number;
  isPaid: boolean;
  paymentLinks: PaymentLink[];
};

export type ShareSplit = {
  splitId: string; // Backend returns SplitId as Guid, converted to string
  code: string;
  participants: ShareParticipant[];
};
