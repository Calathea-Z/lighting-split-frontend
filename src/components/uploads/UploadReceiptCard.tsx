'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import CameraCapture from '../camera/CameraCapture';

export function UploadReceiptCard() {
  const router = useRouter();
  const [isUploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [camOpen, setCamOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  async function handleFile(file: File | null) {
    if (!file || isUploading) return;
    setUploading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/receipts/upload', {
        method: 'POST',
        body: form,
        credentials: 'include',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      });

      if (!res.ok) throw new Error((await res.text()) || `Upload failed ${res.status}`);
      const { id } = (await res.json()) as { id: string };
      router.push(`/receipts/${id}`);
    } catch (e: any) {
      setError(e.message ?? 'Upload failed');
      setUploading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 p-4">
      <div className="mb-2 text-sm text-white/80">Quick upload</div>

      <label className="flex h-28 items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/5 text-center text-sm active:scale-[.99]">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf"
          capture="environment" // camera option on mobile
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
        <span className="px-6">{isUploading ? 'Uploading…' : 'Tap to choose a photo or PDF'}</span>
      </label>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="rounded-xl bg-white/10 px-4 py-2 disabled:opacity-60"
        >
          {isUploading ? 'Please wait…' : 'Upload file'}
        </button>

        <button
          type="button"
          onClick={() => setCamOpen(true)}
          disabled={isUploading}
          className="rounded-xl bg-white/10 px-4 py-2 disabled:opacity-60"
        >
          Use camera
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      <p className="mt-2 text-[11px] text-white/40">JPG/PNG or PDF • ~20MB max</p>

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
