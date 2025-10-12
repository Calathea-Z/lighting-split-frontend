// src/types/share.ts
import type { PaymentStatus } from './payment';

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
  paymentStatus: PaymentStatus;
  paymentUpdatedAt?: string;
  paymentSource?: string;
  paymentNote?: string;
  participantToken?: string; // Token for self-reporting payment
};

export type ShareSplit = {
  splitId: string; // Backend returns SplitId as Guid, converted to string
  code: string;
  participants: ShareParticipant[];
};
