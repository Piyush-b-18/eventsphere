import { Link, NavLink } from 'react-router-dom';
import { CalendarDays, House, Calendar, Info } from 'lucide-react';

const tabs = [
  { to: '/', label: 'Home', icon: House },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/about', label: 'About', icon: Info },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <CalendarDays size={18} />
          </span>
          <span className="text-lg font-semibold">EventSphere</span>
        </Link>

        <div className="hidden gap-6 md:flex">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 text-sm font-medium ${
                  isActive ? 'text-primary' : 'text-gray-600 hover:text-primary'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex gap-2">
          <Link to="/login" className="rounded-full border border-primary px-4 py-1.5 text-sm font-medium text-primary">
            Login
          </Link>
          <Link to="/register" className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white">
            Sign up
          </Link>
        </div>
      </nav>
    </header>
  );
}