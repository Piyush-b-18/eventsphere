import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CalendarDays, Clock, CircleCheck, CircleX, Users, CirclePlus, Pencil, Trash2, Inbox,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { getMyEvents, deleteEvent } from '../../services/eventService';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import { formatDate } from '../../utils/formatDate';

export default function OrganizerDashboard() {
  const location = useLocation();
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, events: [], error: '' });
  const [notice, setNotice] = useState(location.state?.message || '');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getMyEvents()
      .then((events) => {
        if (!cancelled) setState({ loading: false, events, error: '' });
      })
      .catch(() => {
        if (!cancelled) {
          setState({ loading: false, events: [], error: 'Could not load your events. Is the server running?' });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { events } = state;
  const count = (status) => events.filter((e) => e.status === status).length;
  const registered = events.reduce((sum, e) => sum + (e.totalSeats - e.seatsLeft), 0);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEvent(toDelete._id);
      setState((s) => ({ ...s, events: s.events.filter((e) => e._id !== toDelete._id) }));
      setNotice(`"${toDelete.title}" was deleted.`);
    } catch (err) {
      setNotice(err.response?.data?.message || 'Could not delete the event');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Organizer dashboard</h1>
          <p className="text-gray-600">Welcome, {user.name}</p>
        </div>
        <Link to="/organizer/create" className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-medium text-white">
          <CirclePlus size={18} /> Create event
        </Link>
      </div>

      {notice && (
        <p className="mt-5 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800">{notice}</p>
      )}
      {state.error && (
        <p className="mt-5 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard icon={CalendarDays} label="Total events" value={events.length} />
        <StatCard icon={CircleCheck} label="Approved" value={count('approved')} tone="bg-green-50 text-green-700" />
        <StatCard icon={Clock} label="Pending" value={count('pending')} tone="bg-amber-50 text-amber-700" />
        <StatCard icon={CircleX} label="Rejected" value={count('rejected')} tone="bg-red-50 text-red-700" />
        <StatCard icon={Users} label="Registrations" value={registered} tone="bg-purple-50 text-purple-700" />
      </div>

      <h2 className="mb-3 mt-10 text-xl font-semibold">My events</h2>

      {state.loading ? (
        <p className="py-10 text-center text-gray-500">Loading...</p>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 py-14 text-center">
          <Inbox size={40} className="text-gray-400" />
          <h3 className="mt-3 text-lg font-semibold">No events yet</h3>
          <p className="text-sm text-gray-600">Create your first event to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Event</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Registered</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event._id} className="border-t border-gray-200">
                  <td className="px-4 py-3">
                    <Link to={`/events/${event._id}`} className="font-medium hover:text-primary">
                      {event.title}
                    </Link>
                    <p className="text-xs text-gray-500">{event.category}</p>
                  </td>
                  <td className="px-4 py-3">{formatDate(event.date)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={event.status} />
                    {event.status === 'rejected' && event.rejectionReason && (
                      <p className="mt-1 text-xs text-red-700">Reason: {event.rejectionReason}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {event.totalSeats - event.seatsLeft} / {event.totalSeats}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/organizer/participants/${event._id}`}
                        aria-label={`Participants of ${event.title}`}
                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:border-primary hover:text-primary"
                      >
                        <Users size={16} />
                      </Link>
                      <Link
                        to={`/organizer/edit/${event._id}`}
                        aria-label={`Edit ${event.title}`}
                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:border-primary hover:text-primary"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => setToDelete(event)}
                        aria-label={`Delete ${event.title}`}
                        className="rounded-lg border border-gray-300 p-2 text-gray-700 hover:border-red-500 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={!!toDelete}
        title="Delete this event?"
        message={toDelete ? `"${toDelete.title}" will be removed permanently.` : ''}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}