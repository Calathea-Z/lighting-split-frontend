'use client';
import * as React from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  maxWidth?: number; // optional resize (e.g. 2200)
  jpegQuality?: number; // 0..1 (e.g. .9)
};

export default function CameraCapture({
  open,
  onClose,
  onCapture,
  maxWidth = 2200,
  jpegQuality = 0.9,
}: Props) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // start camera
  React.useEffect(() => {
    let cancelled = false;
    async function start() {
      if (!open) return;
      setError(null);
      setReady(false);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setReady(true);
        }
      } catch (e) {
        setError('Camera access denied or unavailable.');
      }
    }
    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setReady(false);
    };
  }, [open]);

  // pause/resume on tab visibility change
  React.useEffect(() => {
    function vis() {
      const v = videoRef.current;
      if (!v) return;
      if (document.hidden) v.pause();
      else v.play().catch(() => {});
    }
    document.addEventListener('visibilitychange', vis);
    return () => document.removeEventListener('visibilitychange', vis);
  }, []);

  async function snap() {
    const v = videoRef.current;
    if (!v || !ready) return;

    // base size from stream
    const vw = v.videoWidth || 1920;
    const vh = v.videoHeight || 1080;

    // optional downscale for upload performance
    const scale = vw > maxWidth ? maxWidth / vw : 1;
    const cw = Math.round(vw * scale);
    const ch = Math.round(vh * scale);

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(v, 0, 0, cw, ch);

    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), 'image/jpeg', jpegQuality),
    );
    const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: 'image/jpeg' });
    onCapture(file);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
      <div className="absolute inset-x-0 top-0 p-3 flex justify-between items-center text-white/90">
        <button onClick={onClose} className="rounded-lg border border-white/20 px-3 py-1">
          Close
        </button>
        <div className="text-xs">Camera</div>
        <div className="w-[64px]" />
      </div>

      <video ref={videoRef} playsInline autoPlay muted className="flex-1 w-full object-contain" />

      {!ready && (
        <div className="absolute inset-0 grid place-items-center text-white/70 text-sm">
          {error ?? 'Opening camera…'}
        </div>
      )}

      <div className="p-4">
        <button
          onClick={snap}
          disabled={!ready}
          className="w-full rounded-2xl bg-white/10 border border-white/20 py-3 disabled:opacity-60"
        >
          {ready ? 'Snap & Upload' : 'Please wait…'}
        </button>
        <p className="mt-2 text-center text-[11px] text-white/40">
          Uses rear camera when available. HTTPS or localhost required.
        </p>
      </div>
    </div>
  );
}
