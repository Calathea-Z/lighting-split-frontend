'use client';

import { ReceiptsService } from '@/lib/services';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import CameraCapture from '../camera/CameraCapture';

/**
 * UploadReceiptCard Component - Receipt upload interface with multiple input methods
 * Provides file upload, camera capture, and drag-and-drop functionality
 * Handles receipt processing and navigation to receipt detail view
 */
export function UploadReceiptCard() {
  const router = useRouter();
  const [isUploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // Camera modal visibility state
  const [camOpen, setCamOpen] = React.useState(false);
  // Reference to hidden file input for programmatic triggering
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  /**
   * Handle file upload to the receipt processing API
   * Supports both file selection and camera capture
   */
  async function handleFile(file: File | null) {
    if (!file || isUploading) return;
    setUploading(true);
    setError(null);

    try {
      const { id } = await ReceiptsService.uploadReceipt(file);

      router.push(`/receipts/${id}`);
    } catch (e: any) {
      setError(e.message ?? 'Upload failed');
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 p-4">
      {/* Upload section header */}
      <div className="mb-2 text-sm text-white/80">Quick upload</div>

      {/* Drag-and-drop file input area */}
      <label className="flex h-28 items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 text-center text-sm active:scale-[.99]">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf"
          capture="environment" // Enable camera option on mobile
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
        <span className="px-6">{isUploading ? 'Uploading…' : 'Tap to choose a photo or PDF'}</span>
      </label>

      {/* Action buttons for different upload methods */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {/* File selection button */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="rounded-xl bg-white/10 px-4 py-2 disabled:opacity-60"
        >
          {isUploading ? 'Please wait…' : 'Upload file'}
        </button>

        {/* Camera capture button */}
        <button
          type="button"
          onClick={() => setCamOpen(true)}
          disabled={isUploading}
          className="rounded-xl bg-white/10 px-4 py-2 disabled:opacity-60"
        >
          Use camera
        </button>
      </div>

      {/* Error message display */}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      {/* File format and size information */}
      <p className="mt-2 text-[11px] text-white/40">JPG/PNG or PDF • ~20MB max</p>

      {/* Camera capture modal */}
      <CameraCapture
        open={camOpen}
        onClose={() => setCamOpen(false)}
        onCapture={(file) => handleFile(file)}
        maxWidth={2200}
        jpegQuality={0.9}
      />
    </div>
  );
}
