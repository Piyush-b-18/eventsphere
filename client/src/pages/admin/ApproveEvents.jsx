import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Check, X, Eye, Inbox } from 'lucide-react';
import { getPendingEvents, approveEvent, rejectEvent } from '../../services/adminService';
import ConfirmModal from '../../components/common/ConfirmModal';
import { CATEGORY_STYLES } from '../../utils/constants';
import { formatDate, formatFee } from '../../utils/formatDate';

export default function ApproveEvents() {
  const [state, setState] = useState({ loading: true, events: [], error: '' });
  const [notice, setNotice] = useState(null); // { text, error }
  const [busyId, setBusyId] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getPendingEvents()
      .then((events) => {
        if (!cancelled) setState({ loading: false, events, error: '' });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, events: [], error: 'Could not load pending events.' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const removeFromList = (id) =>
    setState((s) => ({ ...s, events: s.events.filter((e) => e._id !== id) }));

  const handleApprove = async (event) => {
    setBusyId(event._id);
    try {
      await approveEvent(event._id);
      removeFromList(event._id);
      setNotice({ text: `"${event.title}" is approved and now public.`, error: false });
    } catch (err) {
      setNotice({ text: err.response?.data?.message || 'Could not approve the event', error: true });
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (reason) => {
    const event = rejecting;
    setBusyId(event._id);
    try {
      await rejectEvent(event._id, reason);
      removeFromList(event._id);
      setNotice({ text: `"${event.title}" was rejected.`, error: false });
    } catch (err) {
      setNotice({ text: err.response?.data?.message || 'Could not reject the event', error: true });
    } finally {
      setBusyId(null);
      setRejecting(null);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">Approve events</h1>
      <p className="mt-1 text-gray-600">Review events submitted by organizers before they go public.</p>

      {notice && (
        <p className={`mt-5 rounded-lg px-4 py-2.5 text-sm ${notice.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`}>
          {notice.text}
        </p>
      )}
      {state.error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}

      {state.loading ? (
        <p className="py-16 text-center text-gray-500">Loading...</p>
      ) : state.events.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <Inbox size={40} className="text-gray-400" />
          <h2 className="mt-3 text-lg font-semibold">All caught up</h2>
          <p className="text-sm text-gray-600">No events are waiting for approval.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {state.events.map((event) => {
            const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Technical;
            const Icon = style.icon;
            return (
              <article key={event._id} className="overflow-hidden rounded-xl border border-gray-200 bg-white sm:flex">
                {event.posterUrl ? (
                  <img src={event.posterUrl} alt={event.title} className="h-44 w-full object-cover sm:h-auto sm:w-52" />
                ) : (
                  <div className={`flex h-44 w-full items-center justify-center sm:h-auto sm:w-52 ${style.soft}`}>
                    <Icon size={40} />
                  </div>
                )}

                <div className="flex-1 p-5">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${style.badge}`}>{event.category}</span>
                  <h2 className="mt-2 text-lg font-semibold">{event.title}</h2>
                  <p className="text-sm text-gray-500">
                    By {event.createdBy?.name || 'Unknown'} ({event.createdBy?.email}){event.organizerClub && `, ${event.organizerClub}`}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5"><Calendar size={14} /> {formatDate(event.date)}, {event.time}</span>
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {event.venue}</span>
                    <span className="flex items-center gap-1.5"><Users size={14} /> {event.totalSeats} seats</span>
                    <span>{formatFee(event.fee)}</span>
                  </div>

                  <p className="mt-3 line-clamp-3 text-sm text-gray-700">{event.description}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleApprove(event)}
                      disabled={busyId === event._id}
                      className="flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                    >
                      <Check size={16} /> Approve
                    </button>
                    <button
                      onClick={() => setRejecting(event)}
                      disabled={busyId === event._id}
                      className="flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-60"
                    >
                      <X size={16} /> Reject
                    </button>
                    <Link
                      to={`/events/${event._id}`}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
                    >
                      <Eye size={16} /> View page
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={!!rejecting}
        title="Reject this event?"
        message="Tell the organizer what to fix. They can edit the event and send it again."
        confirmLabel="Reject event"
        danger
        withReason
        busy={!!busyId}
        onConfirm={handleReject}
        onCancel={() => setRejecting(null)}
      />
    </section>
  );
}