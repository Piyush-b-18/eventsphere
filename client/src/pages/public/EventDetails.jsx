import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Calendar, Clock, MapPin, Building2, Trophy, ListChecks, Users, Hourglass, CircleCheck,
} from 'lucide-react';
import api from '../../services/api';
import useAuth from '../../hooks/useAuth';
import { getMyRegistrations, registerForEvent } from '../../services/registrationService';
import RegisterModal from '../../components/events/RegisterModal';
import { CATEGORY_STYLES } from '../../utils/constants';
import { formatDate, formatFee } from '../../utils/formatDate';

const DAY = 24 * 60 * 60 * 1000;

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStudent = user?.role === 'student';

  const [result, setResult] = useState({ key: null, event: null, error: '' });
  const [myReg, setMyReg] = useState({ key: null, registration: null });
  const [showRegister, setShowRegister] = useState(false);
  const [notice, setNotice] = useState('');

  // Load this event from the backend
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/events/${id}`)
      .then((res) => {
        if (!cancelled) setResult({ key: id, event: res.data.event, error: '' });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: id, event: null, error: 'Event not found' });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // If a student is logged in, find out whether they already registered
  useEffect(() => {
    if (!isStudent) return;
    let cancelled = false;
    getMyRegistrations()
      .then((regs) => {
        if (!cancelled) {
          setMyReg({ key: id, registration: regs.find((r) => r.event._id === id) || null });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id, isStudent]);

  const loading = result.key !== id;
  const event = result.event;
  const registration = myReg.key === id ? myReg.registration : null;

  if (loading) {
    return <p className="py-24 text-center text-gray-500">Loading event...</p>;
  }

  if (!event) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">{result.error}</h1>
        <Link to="/events" className="mt-4 inline-block font-medium text-primary">
          Back to all events
        </Link>
      </section>
    );
  }

  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Technical;
  const soldOut = event.seatsLeft === 0;
  const now = new Date().getTime();
  const closed =
    (event.registrationDeadline && new Date(event.registrationDeadline).getTime() + DAY < now) ||
    new Date(event.date).getTime() + DAY < now;
  const filled = event.totalSeats - event.seatsLeft;
  const percentFull = Math.round((filled / event.totalSeats) * 100);

  const handleRegister = async (payload) => {
    const data = await registerForEvent(id, payload);
    setMyReg({ key: id, registration: data.registration });
    setResult((r) => ({ ...r, event: { ...r.event, seatsLeft: data.seatsLeft } }));
    setShowRegister(false);
    setNotice('You are registered! Your QR ticket is in My Registrations.');
  };

  // Decide which button to show in the register card
  let action;
  if (!user) {
    action = (
      <Link to="/login" className="block rounded-lg bg-accent py-2.5 text-center font-medium text-white">
        Log in to register
      </Link>
    );
  } else if (!isStudent) {
    action = (
      <p className="rounded-lg bg-gray-100 px-3 py-2 text-center text-sm text-gray-600">
        Only students can register for events.
      </p>
    );
  } else if (registration) {
    action = (
      <div className="rounded-lg bg-green-50 px-3 py-3 text-center text-sm text-green-800">
        <p className="flex items-center justify-center gap-1.5 font-medium">
          <CircleCheck size={16} /> You are registered
        </p>
        <p className="mt-1">Ticket: {registration.ticketCode}</p>
        <Link to="/student/registrations" className="mt-2 inline-block font-medium text-primary">
          View my ticket
        </Link>
      </div>
    );
  } else if (soldOut || closed) {
    action = (
      <button disabled className="w-full rounded-lg bg-gray-300 py-2.5 font-medium text-gray-600">
        {soldOut ? 'Sold out' : 'Registration closed'}
      </button>
    );
  } else {
    action = (
      <button
        onClick={() => setShowRegister(true)}
        className="w-full rounded-lg bg-accent py-2.5 font-medium text-white"
      >
        Register now
      </button>
    );
  }

  const tiles = [
    { icon: Calendar, label: 'Date', value: formatDate(event.date) },
    { icon: Clock, label: 'Time', value: event.time },
    { icon: MapPin, label: 'Venue', value: event.venue },
    { icon: Building2, label: 'Department', value: event.department || 'All' },
  ];

  return (
    <div>
      {/* Top banner */}
      <div className="bg-primary text-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Link to="/events" className="mb-4 inline-flex items-center gap-1 text-sm text-indigo-200 hover:text-white">
            <ArrowLeft size={16} /> All events
          </Link>
          <div>
            <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${style.badge}`}>{event.category}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{event.title}</h1>
          {event.organizerClub && <p className="mt-1 text-indigo-200">Organized by {event.organizerClub}</p>}
        </div>
      </div>

      {/* Shown only to the owner or an admin when the event isn't public yet */}
      {event.status !== 'approved' && (
        <div className="bg-amber-50 px-4 py-3 text-center text-sm text-amber-800">
          This event is <strong>{event.status}</strong> and not visible to the public.
          {event.status === 'rejected' && event.rejectionReason && ` Reason: ${event.rejectionReason}`}
        </div>
      )}

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          {event.posterUrl && (
            <img src={event.posterUrl} alt={event.title} className="max-h-96 w-full rounded-xl object-cover" />
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                <Icon size={20} className="text-primary" />
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="font-medium">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h2 className="mb-2 text-xl font-semibold">About this event</h2>
            <p className="whitespace-pre-line text-gray-700">{event.description}</p>
          </div>

          {event.rules && (
            <div>
              <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold">
                <ListChecks size={20} className="text-primary" /> Rules
              </h2>
              <p className="whitespace-pre-line text-gray-700">{event.rules}</p>
            </div>
          )}

          {event.prizes && (
            <div>
              <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold">
                <Trophy size={20} className="text-accent" /> Prizes
              </h2>
              <p className="whitespace-pre-line text-gray-700">{event.prizes}</p>
            </div>
          )}

          {event.teamAllowed && (
            <div>
              <h2 className="mb-2 flex items-center gap-2 text-xl font-semibold">
                <Users size={20} className="text-primary" /> Team event
              </h2>
              <p className="text-gray-700">
                Teams of {event.minTeamSize} to {event.maxTeamSize} members.
              </p>
            </div>
          )}
        </div>

        {/* Register card */}
        <aside className="self-start rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between">
            <span className={`text-2xl font-bold ${event.fee > 0 ? 'text-amber-700' : 'text-green-700'}`}>
              {formatFee(event.fee)}
            </span>
            <span className="text-sm text-gray-500">{event.teamAllowed ? 'Team event' : 'Individual'}</span>
          </div>

          <div className="mt-4 flex justify-between text-sm text-gray-600">
            <span>{soldOut ? 'No seats left' : `${event.seatsLeft} of ${event.totalSeats} seats left`}</span>
            <span>{percentFull}% full</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
            <div className="h-full bg-primary" style={{ width: `${percentFull}%` }} />
          </div>

          {event.registrationDeadline && (
            <p className="mt-4 flex items-center gap-1.5 text-sm text-gray-600">
              <Hourglass size={14} /> Register by {formatDate(event.registrationDeadline)}
            </p>
          )}

          <div className="mt-5">{action}</div>
          {notice && <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>}
        </aside>
      </div>

      {showRegister && (
        <RegisterModal event={event} onClose={() => setShowRegister(false)} onSubmit={handleRegister} />
      )}
    </div>
  );
}