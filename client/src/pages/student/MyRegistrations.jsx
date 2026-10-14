import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, Users, Inbox, CircleCheck, X } from 'lucide-react';
import { getMyRegistrations, cancelRegistration } from '../../services/registrationService';
import ConfirmModal from '../../components/common/ConfirmModal';
import { CATEGORY_STYLES } from '../../utils/constants';
import { formatDate, formatFee } from '../../utils/formatDate';

const DAY = 24 * 60 * 60 * 1000;

export default function MyRegistrations() {
  const [state, setState] = useState({ loading: true, regs: [], error: '' });
  const [tab, setTab] = useState('upcoming');
  const [notice, setNotice] = useState('');
  const [toCancel, setToCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getMyRegistrations()
      .then((regs) => {
        if (!cancelled) setState({ loading: false, regs, error: '' });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, regs: [], error: 'Could not load your registrations. Is the server running?' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const now = new Date().getTime();
  const isUpcoming = (reg) => new Date(reg.event.date).getTime() + DAY >= now;
  const upcoming = state.regs.filter(isUpcoming);
  const past = state.regs.filter((r) => !isUpcoming(r));
  const shown = tab === 'upcoming' ? upcoming : past;

  const handleCancel = async () => {
    setBusy(true);
    try {
      await cancelRegistration(toCancel._id);
      setState((s) => ({ ...s, regs: s.regs.filter((r) => r._id !== toCancel._id) }));
      setNotice(`Your registration for "${toCancel.event.title}" was cancelled.`);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Could not cancel the registration');
    } finally {
      setBusy(false);
      setToCancel(null);
    }
  };

  const tabClass = (name) =>
    `rounded-full px-4 py-1.5 text-sm font-medium ${
      tab === name ? 'bg-primary text-white' : 'border border-gray-300 text-gray-700'
    }`;

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold">My registrations</h1>
      <p className="mt-1 text-gray-600">Show the QR code at the venue to check in.</p>

      <div className="mt-6 flex gap-2">
        <button onClick={() => setTab('upcoming')} className={tabClass('upcoming')}>
          Upcoming ({upcoming.length})
        </button>
        <button onClick={() => setTab('past')} className={tabClass('past')}>
          Past ({past.length})
        </button>
      </div>

      {notice && <p className="mt-5 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800">{notice}</p>}
      {state.error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}

      {state.loading ? (
        <p className="py-16 text-center text-gray-500">Loading...</p>
      ) : shown.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <Inbox size={40} className="text-gray-400" />
          <h2 className="mt-3 text-lg font-semibold">
            {tab === 'upcoming' ? 'No upcoming registrations' : 'No past events yet'}
          </h2>
          <Link to="/events" className="mt-3 font-medium text-primary">
            Browse events
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {shown.map((reg) => {
            const event = reg.event;
            const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Technical;
            return (
              <article key={reg._id} className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${style.badge}`}>{event.category}</span>
                  <Link to={`/events/${event._id}`} className="mt-2 block text-lg font-semibold hover:text-primary">
                    {event.title}
                  </Link>

                  <div className="mt-2 space-y-1 text-sm text-gray-600">
                    <p className="flex items-center gap-1.5"><Calendar size={14} /> {formatDate(event.date)}, {event.time}</p>
                    <p className="flex items-center gap-1.5"><MapPin size={14} /> {event.venue}</p>
                    {reg.teamName && (
                      <p className="flex items-center gap-1.5">
                        <Users size={14} /> Team {reg.teamName} ({reg.teamMembers.length + 1} members)
                      </p>
                    )}
                    <p>Fee: {formatFee(event.fee)}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {reg.attended && (
                      <span className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                        <CircleCheck size={14} /> Checked in
                      </span>
                    )}
                    {tab === 'upcoming' && !reg.attended && (
                      <button
                        onClick={() => setToCancel(reg)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700"
                      >
                        <X size={14} /> Cancel registration
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-center self-center rounded-xl bg-gray-50 p-4">
                  <QRCodeSVG value={reg.ticketCode} size={110} />
                  <p className="mt-2 font-mono text-sm font-semibold tracking-wide">{reg.ticketCode}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={!!toCancel}
        title="Cancel this registration?"
        message={toCancel ? `Your seat for "${toCancel.event.title}" will be released.` : ''}
        confirmLabel="Cancel registration"
        danger
        busy={busy}
        onConfirm={handleCancel}
        onCancel={() => setToCancel(null)}
      />
    </section>
  );
}