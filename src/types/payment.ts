export type PaymentStatus =
  | 'Unpaid'
  | 'SelfReported'
  | 'Verified'
  | 'Paid'
  | 'PartiallyPaid'
  | 'Refunded'
  | 'Disputed';

export type PaymentStatusDisplay = {
  label: string;
  bgColor: string;
  borderColor: string;
  color: string;
};

export const PAYMENT_STATUS_DISPLAY: Record<PaymentStatus, PaymentStatusDisplay> = {
  Unpaid: {
    label: 'Unpaid',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    color: 'text-amber-500',
  },
  SelfReported: {
    label: 'I Paid',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    color: 'text-blue-500',
  },
  Verified: {
    label: 'Verified',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    color: 'text-green-500',
  },
  Paid: {
    label: 'Paid',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    color: 'text-green-500',
  },
  PartiallyPaid: {
    label: 'Partially Paid',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    color: 'text-yellow-500',
  },
  Refunded: {
    label: 'Refunded',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    color: 'text-red-500',
  },
  Disputed: {
    label: 'Disputed',
    bgColor: 'bg-red-600/10',
    borderColor: 'border-red-600/20',
    color: 'text-red-600',
  },
};
