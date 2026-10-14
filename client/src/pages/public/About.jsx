import { Link } from 'react-router-dom';
import { Search, Ticket, QrCode, ShieldCheck, Users, BarChart3 } from 'lucide-react';

const features = [
  { icon: Search, title: 'One place for every event', text: 'Search and filter technical, cultural, sports, academic and workshop events.' },
  { icon: Ticket, title: 'Easy registration', text: 'Register alone or as a team in a few clicks, and cancel any time.' },
  { icon: QrCode, title: 'QR tickets', text: 'Every registration gets a QR ticket for quick check-in at the venue.' },
  { icon: ShieldCheck, title: 'Approved listings', text: 'Organizer events are reviewed by an admin before they go public.' },
  { icon: Users, title: 'Built for organizers', text: 'Create events, upload posters, view participants and mark attendance.' },
  { icon: BarChart3, title: 'Participation data', text: 'Registration and attendance numbers help plan better events.' },
];

const team = ['Piyush Bairagi', 'Shreya Kore', 'Chinmayee Muley'];

export default function About() {
  return (
    <div>
      <section className="bg-primary px-4 py-16 text-center text-white">
        <h1 className="text-4xl font-bold tracking-tight">About EventSphere</h1>
        <p className="mx-auto mt-3 max-w-2xl text-indigo-200">
          A web platform that brings every college event into one searchable place, so students never
          miss an opportunity and organizers spend less time on paperwork.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-8 text-center text-2xl font-bold">What you can do</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-gray-200 bg-white p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-primary">
                <Icon size={22} />
              </span>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-gray-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 px-4 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-2xl font-bold">The team</h2>
          <p className="mt-2 text-gray-600">
            Built as a mini project for Principles of Management & Entrepreneurship, Department of
            Artificial Intelligence & Data Science, NMIET, Pune.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {team.map((name) => (
              <span key={name} className="rounded-full bg-white px-4 py-2 text-sm font-medium shadow-sm">
                {name}
              </span>
            ))}
          </div>
          <Link to="/events" className="mt-8 inline-block rounded-full bg-accent px-6 py-2.5 font-medium text-white">
            Browse events
          </Link>
        </div>
      </section>
    </div>
  );
}