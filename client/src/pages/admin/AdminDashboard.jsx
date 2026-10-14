import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CircleCheck, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { getPendingEvents } from '../../services/adminService';
import StatCard from '../../components/dashboard/StatCard';
import { formatDate } from '../../utils/formatDate';

export default function AdminDashboard() {
  const [state, setState] = useState({ loading: true, pending: [], live: 0, error: '' });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPendingEvents(), api.get('/events', { params: { limit: 1 } })])
      .then(([pending, live]) => {
        if (!cancelled) setState({ loading: false, pending, live: live.data.total, error: '' });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, pending: [], live: 0, error: 'Could not load dashboard data.' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <p className="mt-1 text-gray-600">An overview of events on EventSphere.</p>

      {state.error && <p className="mt-5 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <StatCard icon={Clock} label="Waiting for approval" value={state.loading ? '...' : state.pending.length} tone="bg-amber-50 text-amber-700" />
        <StatCard icon={CircleCheck} label="Live events" value={state.loading ? '...' : state.live} tone="bg-green-50 text-green-700" />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Waiting for review</h2>
        <Link to="/admin/approve" className="flex items-center gap-1 font-medium text-primary">
          Review all <ArrowRight size={16} />
        </Link>
      </div>

      {!state.loading && state.pending.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-gray-300 py-10 text-center text-gray-600">
          Nothing is waiting for approval.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
          {state.pending.slice(0, 3).map((event) => (
            <li key={event._id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{event.title}</p>
                <p className="text-sm text-gray-500">
                  {event.organizerClub || event.createdBy?.name} · {formatDate(event.date)}
                </p>
              </div>
              <Link to="/admin/approve" className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm">
                Review
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-10 text-sm text-gray-500">User management and reports will be added in a later step.</p>
    </section>
  );
}