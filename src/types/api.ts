// src/types/api.ts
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
