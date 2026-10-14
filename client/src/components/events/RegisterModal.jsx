import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { formatFee } from '../../utils/formatDate';

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

// Opens for both individual events (a simple confirm) and team events (team name and members)
export default function RegisterModal({ event, onClose, onSubmit }) {
  const [teamName, setTeamName] = useState('');
  const [members, setMembers] = useState(
    Array.from({ length: Math.max(event.minTeamSize - 1, 0) }, () => ({ name: '', email: '' }))
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const maxMembers = event.maxTeamSize - 1;

  const updateMember = (index, field, value) =>
    setMembers(members.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  const addMember = () => setMembers([...members, { name: '', email: '' }]);
  const removeMember = (index) => setMembers(members.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSubmit(event.teamAllowed ? { teamName, teamMembers: members } : {});
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4" role="dialog" aria-modal="true">
      <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold">Register for {event.title}</h2>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        {event.teamAllowed ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-600">
              Team size: {event.minTeamSize} to {event.maxTeamSize} members including you. A team uses one seat.
            </p>
            <div>
              <label className="mb-1 block text-sm font-medium">Team name</label>
              <input value={teamName} onChange={(e) => setTeamName(e.target.value)} required className={inputClass} />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium">Other team members</p>
              <div className="space-y-2">
                {members.map((m, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={m.name}
                      onChange={(e) => updateMember(i, 'name', e.target.value)}
                      placeholder="Name"
                      required
                      className={inputClass}
                    />
                    <input
                      type="email"
                      value={m.email}
                      onChange={(e) => updateMember(i, 'email', e.target.value)}
                      placeholder="Email"
                      required
                      className={inputClass}
                    />
                    {members.length > Math.max(event.minTeamSize - 1, 0) && (
                      <button
                        type="button"
                        onClick={() => removeMember(i)}
                        aria-label="Remove member"
                        className="rounded-lg border border-gray-300 px-2 text-gray-600 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {members.length < maxMembers && (
                <button
                  type="button"
                  onClick={addMember}
                  className="mt-2 flex items-center gap-1.5 text-sm font-medium text-primary"
                >
                  <Plus size={16} /> Add member
                </button>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-600">You are about to register for this event. A ticket with a QR code will be created for you.</p>
        )}

        {event.fee > 0 && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Fee: {formatFee(event.fee)}. Online payment is not part of this version, so the organizers collect the fee at the event.
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {busy ? 'Registering...' : 'Confirm registration'}
          </button>
        </div>
      </form>
    </div>
  );
}