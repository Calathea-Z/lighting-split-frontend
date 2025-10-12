'use client';

import SplitSession from '@/components/splits/SplitSession';
import { useParams } from 'next/navigation';

/**
 * Split Page - Individual split management interface
 * Displays split session with participants, totals, and share link management
 * Provides owner controls for rotating and revoking share links
 */
export default function SplitPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <div className="p-4 text-red-500">Split ID is required.</div>;
  }

  return <SplitSession id={id} />;
}
