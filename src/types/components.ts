// Component-specific types and interfaces

// EditableRow component types
export type EditableItem = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  position: number;
  version: number;
};

// ItemsList component types
export type ItemsListItem = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  position: number;
  isSystemGenerated: boolean;
  notes?: string | null;
  unit?: string | null;
  category?: string | null;
};

// ReceiptReview component types
export type EditDraft = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  position: number;
  version: number;
};

export type QRCodeProps = {
  value: string;
  size?: number;
  className?: string;
  onDownload?: () => void;
};

// TotalsBar component types
export type MaybeNum = number | null | undefined;

export type TotalsBarProps = {
  subTotal?: MaybeNum;
  tax?: MaybeNum;
  tip?: MaybeNum;
  total?: MaybeNum;
  computedItemsSubtotal?: MaybeNum;
  baselineSubtotal?: MaybeNum;
  discrepancy?: MaybeNum;
};

// Pill component types (used in ReceiptReview)
export type PillProps = {
  label: string;
  value: number;
};

// CameraCapture component types
export type CameraCaptureProps = {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  maxWidth?: number;
  jpegQuality?: number;
};
