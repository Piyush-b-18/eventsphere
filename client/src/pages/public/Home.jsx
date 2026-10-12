import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Ticket, QrCode } from 'lucide-react';
import api from '../../services/api';
import EventCard from '../../components/events/EventCard';
import EventCardSkeleton from '../../components/events/EventCardSkeleton';
import { CATEGORIES, CATEGORY_STYLES } from '../../utils/constants';

const steps = [
  { icon: Search, title: 'Discover', text: 'Search and filter every event happening on campus.' },
  { icon: Ticket, title: 'Register', text: 'Sign up in a few clicks, alone or with your team.' },
  { icon: QrCode, title: 'Get your QR ticket', text: 'Show it at the gate for quick check-in.' },
];

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [upcoming, setUpcoming] = useState({ loading: true, events: [] });

  // Load the next 4 events
  useEffect(() => {
    api
      .get('/events', { params: { limit: 4, sort: 'upcoming' } })
      .then((res) => setUpcoming({ loading: false, events: res.data.events }))
      .catch(() => setUpcoming({ loading: false, events: [] }));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(query.trim() ? `/events?search=${encodeURIComponent(query.trim())}` : '/events');
  };

  return (
    <div>
      {/* 1. Hero */}
      <section className="bg-primary px-4 py-16 text-center text-white">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Discover every event on campus.
        </h1>
        <p className="mt-3 text-indigo-200">Hackathons, workshops, fests and sports in one place.</p>

        <form
          onSubmit={handleSearch}
          className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-xl bg-white p-1.5"
        >
          <Search size={18} className="ml-3 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, clubs, workshops..."
            className="flex-1 bg-transparent px-1 py-2 text-gray-900 outline-none"
          />
          <button type="submit" className="rounded-lg bg-accent px-5 py-2 font-medium text-white">
            Search
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/events?category=${cat}`}
              className="rounded-full bg-white/15 px-4 py-1 text-sm hover:bg-white/25"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Upcoming events */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-bold">Upcoming events</h2>
          <Link to="/events" className="flex items-center gap-1 font-medium text-primary">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {upcoming.loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <EventCardSkeleton key={n} />
            ))}
          </div>
        ) : upcoming.events.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 py-10 text-center text-gray-600">
            No upcoming events yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {upcoming.events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Browse by category */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="mb-6 text-2xl font-bold">Browse by category</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const { soft, icon: Icon } = CATEGORY_STYLES[cat];
            return (
              <Link
                key={cat}
                to={`/events?category=${cat}`}
                className={`flex flex-col items-center gap-2 rounded-xl py-6 font-medium transition hover:-translate-y-1 hover:shadow-md ${soft}`}
              >
                <Icon size={28} />
                {cat}
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. How it works */}
      <section className="bg-gray-50 px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-8 text-center text-2xl font-bold">How it works</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <div key={title} className="rounded-xl bg-white p-6 text-center shadow-sm">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-primary">
                  <Icon size={22} />
                </span>
                <h3 className="mt-4 font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="mt-1 text-sm text-gray-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}