/**
 * Receipt Utilities - Business Logic for Receipt Processing
 *
 * Contains utility functions for working with receipt data and status.
 * Separated from types to keep business logic separate from type definitions.
 */

// Terminal statuses that indicate receipt processing is complete
export const TERMINAL_RECEIPT_STATUSES = new Set(['Success', 'Partial', 'Failed', 'Parsed']);

/**
 * Check if a receipt status is terminal (processing complete)
 * Used to determine when to stop polling for receipt updates
 * @param status - Receipt status to check
 * @returns true if status is terminal, false otherwise
 */
export const isTerminalReceiptStatus = (status?: string) =>
  !!status && TERMINAL_RECEIPT_STATUSES.has(status);
