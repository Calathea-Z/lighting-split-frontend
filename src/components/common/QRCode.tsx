'use client';

import QRCodeLib from 'qrcode';
import { useEffect, useRef, useState } from 'react';

import type { QRCodeProps } from '@/types/components';

/**
 * QRCode Component - Generates and displays QR codes for sharing URLs
 *
 * Features:
 * - Generates QR code from URL string
 * - Optional download functionality
 * - Customizable size and styling
 * - Error handling for invalid URLs
 */
export default function QRCode({ value, size = 200, className = '', onDownload }: QRCodeProps) {
  // Canvas reference for QR code rendering
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(true); // Loading state for QR generation
  const [error, setError] = useState<string | null>(null);

  /**
   * QR Code Generation Effect
   *
   * Generates a new QR code whenever the value or size changes.
   * Uses the qrcode library to render the QR code directly to a canvas element.
   *
   * @dependencies value, size - Re-runs when either changes
   */
  useEffect(() => {
    const generateQR = async () => {
      // Early return if canvas or value is not available
      if (!canvasRef.current || !value) return;

      // Reset state for new generation
      setIsGenerating(true);
      setError(null);

      try {
        // Generate QR code using qrcode library
        await QRCodeLib.toCanvas(canvasRef.current, value, {
          width: size, // Canvas width in pixels
          margin: 2, // White border around QR code
          color: {
            dark: '#000000', // QR code color (black)
            light: '#FFFFFF', // Background color (white)
          },
        });
      } catch (err) {
        // Handle generation errors gracefully
        setError('Failed to generate QR code');
        console.error('QR Code generation error:', err);
      } finally {
        // Always clear loading state
        setIsGenerating(false);
      }
    };

    generateQR();
  }, [value, size]);

  /**
   * Download Handler
   *
   * Converts the canvas QR code to a PNG image and triggers download.
   * Uses the HTML5 download attribute for cross-browser compatibility.
   */
  const handleDownload = async () => {
    if (!canvasRef.current) return;

    try {
      // Create temporary download link
      const link = document.createElement('a');
      link.download = 'split-share-qr.png'; // Descriptive filename
      link.href = canvasRef.current.toDataURL(); // Convert canvas to PNG
      link.click(); // Trigger download

      // Notify parent component of successful download
      onDownload?.();
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  // Error State: Display fallback UI when QR generation fails
  if (error) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 rounded-lg ${className}`}
        style={{ width: size, height: size }}
        role="alert"
        aria-label="QR Code generation failed"
      >
        <div className="text-center text-gray-500 text-sm">
          <div className="mb-2">⚠️</div>
          <div>QR Code Error</div>
        </div>
      </div>
    );
  }

  // Main QR Code Display
  return (
    <div className={`relative ${className}`}>
      {/* Canvas element for QR code rendering */}
      <canvas
        ref={canvasRef}
        className={`rounded-lg ${isGenerating ? 'opacity-50' : ''}`}
        style={{ width: size, height: size }}
        aria-label={`QR code for ${value}`}
      />

      {/* Loading overlay during QR generation */}
      {isGenerating && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg">
          <div className="text-sm text-gray-600">Generating...</div>
        </div>
      )}

      {/* Download button (only shown when onDownload is provided and not generating) */}
      {onDownload && !isGenerating && (
        <button
          onClick={handleDownload}
          className="absolute -bottom-4 -right-4 bg-emerald-600 text-white rounded-full p-2 shadow-lg hover:bg-emerald-700 transition-colors z-10"
          title="Download QR Code"
          aria-label="Download QR code as PNG image"
        >
          {/* Download icon */}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
