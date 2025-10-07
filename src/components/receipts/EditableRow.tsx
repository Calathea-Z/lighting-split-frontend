'use client';

import { useState } from 'react';

type Item = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  position: number;
  version: number;
};

export default function EditableRow({
  item,
  onSave,
  onDelete,
}: {
  item: Item;
  onSave: (p: Item) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(item);
  const [editing, setEditing] = useState(false);

  const line = (draft.qty ?? 0) * (draft.unitPrice ?? 0);

  return (
    <tr className="bg-white/5 rounded-xl">
      <td className="p-2">
        <input
          className="w-full bg-transparent border border-white/10 rounded-lg px-2 py-1"
          disabled={!editing}
          value={draft.label}
          onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        />
      </td>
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
      <td className="p-2 text-right opacity-80">${line.toFixed(2)}</td>
      <td className="p-2 text-right space-x-2">
        {!editing ? (
          <>
            <button className="px-3 py-1 rounded-lg bg-white/10" onClick={() => setEditing(true)}>
              Edit
            </button>
            <button className="px-3 py-1 rounded-lg bg-red-600/70" onClick={onDelete}>
              Delete
            </button>
          </>
        ) : (
          <>
            <button
              className="px-3 py-1 rounded-lg bg-emerald-600/80"
              onClick={() => {
                setEditing(false);
                onSave(draft);
              }}
            >
              Save
            </button>
            <button
              className="px-3 py-1 rounded-lg bg-white/10"
              onClick={() => {
                setDraft(item);
                setEditing(false);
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
