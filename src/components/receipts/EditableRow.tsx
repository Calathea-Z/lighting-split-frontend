'use client';

import type { EditableItem } from '@/types/components';
import { useState } from 'react';

/**
 * EditableRow Component - Inline editable table row for receipt items
 * Allows users to edit item details (name, quantity, price) directly in the table
 * Provides edit/save/cancel/delete functionality with optimistic updates
 */
export default function EditableRow({
  item,
  onSave,
  onDelete,
}: {
  item: EditableItem; // The receipt item data to display and edit
  onSave: (p: EditableItem) => void; // Callback when item is saved
  onDelete: () => void; // Callback when item is deleted
}) {
  // Local draft state for editing (starts with original item data)
  const [draft, setDraft] = useState(item);
  // Whether the row is currently in edit mode
  const [editing, setEditing] = useState(false);

  // Calculate line total (quantity × unit price)
  const line = (draft.qty ?? 0) * (draft.unitPrice ?? 0);

  return (
    <tr className="bg-white/5 rounded-xl">
      {/* Item name/label input */}
      <td className="p-2">
        <input
          className="w-full bg-transparent border border-white/10 rounded-lg px-2 py-1"
          disabled={!editing}
          value={draft.label}
          onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        />
      </td>
      {/* Quantity input */}
      <td className="p-2 text-right">
        <input
          className="w-20 text-right bg-transparent border border-white/10 rounded-lg px-2 py-1"
          type="number"
          step="0.01"
          disabled={!editing}
          value={draft.qty}
          onChange={(e) => setDraft({ ...draft, qty: Number(e.target.value) })}
        />
      </td>
      {/* Unit price input */}
      <td className="p-2 text-right">
        <input
          className="w-24 text-right bg-transparent border border-white/10 rounded-lg px-2 py-1"
          type="number"
          step="0.01"
          disabled={!editing}
          value={draft.unitPrice}
          onChange={(e) => setDraft({ ...draft, unitPrice: Number(e.target.value) })}
        />
      </td>
      {/* Calculated line total (read-only) */}
      <td className="p-2 text-right opacity-80">${line.toFixed(2)}</td>
      {/* Action buttons column */}
      <td className="p-2 text-right space-x-2">
        {!editing ? (
          <>
            {/* Edit mode buttons - shown when not editing */}
            <button className="px-3 py-1 rounded-lg bg-white/10" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="px-3 py-1 rounded-lg bg-red-600/70" onClick={onDelete}>
              Delete
            </button>
          </>
        ) : (
          <>
            {/* Save/Cancel buttons - shown when editing */}
            <button
              className="px-3 py-1 rounded-lg bg-emerald-600/80"
              onClick={() => {
                setEditing(false);
                onSave(draft); // Save the draft changes
              }}
            >
              Save
            </button>
            <button
              className="px-3 py-1 rounded-lg bg-white/10"
              onClick={() => {
                setDraft(item); // Reset draft to original item
                setEditing(false); // Exit edit mode
              }}
            >
              Cancel
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
