import { useState } from 'react';

// Popup used for "Delete this event?" and "Reject with a reason"
export default function ConfirmModal({
  open, title, message, confirmLabel = 'Confirm', danger = false,
  withReason = false, busy = false, onConfirm, onCancel,
}) {
  const [reason, setReason] = useState('');
  if (!open) return null;

  const close = () => {
    setReason('');
    onCancel();
  };
  const confirm = () => {
    onConfirm(reason.trim());
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-gray-600">{message}</p>

        {withReason && (
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Reason (the organizer will see this)"
            className="mt-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={close}
            disabled={busy}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={confirm}
            disabled={busy || (withReason && !reason.trim())}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-60 ${
              danger ? 'bg-red-600' : 'bg-primary'
            }`}
          >
            {busy ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}