import { CheckCircle, Clock, DollarSign } from 'lucide-react';
import type { PaymentStatus } from '../../types/payment';
import { PAYMENT_STATUS_DISPLAY } from '../../types/payment';

interface PaymentStatusChipProps {
  status: PaymentStatus;
  className?: string;
}

export default function PaymentStatusChip({ status, className = '' }: PaymentStatusChipProps) {
  const display = PAYMENT_STATUS_DISPLAY[status];

  const icons: Record<PaymentStatus, React.ReactNode> = {
    Unpaid: <Clock className="w-3.5 h-3.5" />,
    SelfReported: <DollarSign className="w-3.5 h-3.5" />,
    Verified: <CheckCircle className="w-3.5 h-3.5" />,
    Paid: <CheckCircle className="w-3.5 h-3.5" />,
    PartiallyPaid: <DollarSign className="w-3.5 h-3.5" />,
    Refunded: <DollarSign className="w-3.5 h-3.5" />,
    Disputed: <DollarSign className="w-3.5 h-3.5" />,
  };

  const icon = icons[status];

  return (
    <div
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
        border ${display.bgColor} ${display.borderColor} ${display.color}
        text-xs font-medium
        transition-colors duration-200
        ${className}
      `}
    >
      {icon}
      <span>{display.label}</span>
    </div>
  );
}
