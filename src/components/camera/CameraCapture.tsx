'use client';
import { CameraCaptureProps } from '@/types/components';
import * as React from 'react';

/**
 * CameraCapture Component - Full-screen camera interface for capturing receipt photos
 * Provides camera access, photo capture, and automatic image optimization
 */
export default function CameraCapture({
  open,
  onClose,
  onCapture,
  maxWidth = 2200,
  jpegQuality = 0.9,
}: CameraCaptureProps) {
  // Reference to the video element displaying camera feed
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  // Reference to the media stream for cleanup
  const streamRef = React.useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Initialize camera when component opens
  React.useEffect(() => {
    let cancelled = false;
    async function start() {
      if (!open) return;
      setError(null);
      setCameraReady(false);
      try {
        // Request camera access with rear camera preference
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
          setCameraReady(true);
        }
      } catch (e) {
        setError('Camera access denied or unavailable.');
      }
    }
    start();
    return () => {
      cancelled = true;
      // Clean up camera stream when component unmounts or closes
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraReady(false);
    };
  }, [open]);

  // Pause/resume camera when tab becomes hidden/visible to save battery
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

  /**
   * Capture a photo from the camera stream
   * Automatically resizes and compresses the image for optimal upload performance
   */
  async function snap() {
    const v = videoRef.current;
    if (!v || !cameraReady) return;

    // Get actual video dimensions from the stream
    const vw = v.videoWidth || 1920;
    const vh = v.videoHeight || 1080;

    // Calculate scaling factor to reduce file size if needed
    const scale = vw > maxWidth ? maxWidth / vw : 1;
    const cw = Math.round(vw * scale);
    const ch = Math.round(vh * scale);

    // Create canvas to capture the current video frame
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(v, 0, 0, cw, ch);

    // Convert canvas to compressed JPEG blob
    const blob = await new Promise<Blob>((res) =>
      canvas.toBlob((b) => res(b!), 'image/jpeg', jpegQuality),
    );
    // Create file with timestamp for unique naming
    const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: 'image/jpeg' });
    onCapture(file);
    onClose();
  }

  // Don't render if camera modal is closed
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col">
      {/* Header with close button and title */}
      <div className="absolute inset-x-0 top-0 p-3 flex justify-between items-center text-white/90">
        <button onClick={onClose} className="rounded-lg border border-white/20 px-3 py-1">
          Close
        </button>
        <div className="text-xs">Camera</div>
        <div className="w-[64px]" />
      </div>

      {/* Video element displaying camera feed */}
      <video ref={videoRef} playsInline autoPlay muted className="flex-1 w-full object-contain" />

      {/* Loading/error overlay */}
      {!cameraReady && (
        <div className="absolute inset-0 grid place-items-center text-white/70 text-sm">
          {error ?? 'Opening camera…'}
        </div>
      )}

      {/* Capture button and instructions */}
      <div className="p-4">
        <button
          onClick={snap}
          disabled={!cameraReady}
          className="w-full rounded-2xl bg-white/10 border border-white/20 py-3 disabled:opacity-60"
        >
          {cameraReady ? 'Snap & Upload' : 'Please wait…'}
        </button>
        <p className="mt-2 text-center text-[11px] text-white/40">
          Uses rear camera when available. HTTPS or localhost required.
        </p>
      </div>
    </div>
  );
}
