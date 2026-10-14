import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays, House, Calendar, Info, Ticket,
  LayoutDashboard, CirclePlus, CircleCheck, Users, LogOut, Menu, X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

// Tabs shown for each type of visitor
const tabsByRole = {
  visitor: [
    { to: '/', label: 'Home', icon: House },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/about', label: 'About', icon: Info },
  ],
  student: [
    { to: '/', label: 'Home', icon: House },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/student/registrations', label: 'My Registrations', icon: Ticket },
  ],
  organizer: [
    { to: '/organizer', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/organizer/create', label: 'Create Event', icon: CirclePlus },
    { to: '/events', label: 'Events', icon: Calendar },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/approve', label: 'Approve Events', icon: CircleCheck },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
  ],
};

const linkClass = ({ isActive }) =>
  `flex items-center gap-1.5 text-sm font-medium ${
    isActive ? 'text-primary' : 'text-gray-600 hover:text-primary'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // mobile menu
  const tabs = tabsByRole[user ? user.role : 'visitor'];

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <CalendarDays size={18} />
          </span>
          <span className="text-lg font-semibold">EventSphere</span>
        </Link>

        {/* Desktop tabs */}
        <div className="hidden gap-6 md:flex">
          {tabs.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={linkClass}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </div>

        {/* Desktop user area */}
        <div className="hidden md:block">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right leading-tight">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs capitalize text-gray-500">{user.role}</p>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="flex items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:border-primary hover:text-primary"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="rounded-full border border-primary px-4 py-1.5 text-sm font-medium text-primary">
                Login
              </Link>
              <Link to="/register" className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white">
                Sign up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="rounded-lg p-2 text-gray-700 md:hidden"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile menu panel */}
      {open && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {tabs.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end onClick={closeMenu} className={linkClass}>
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </div>

          <div className="mt-4 border-t border-gray-200 pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="leading-tight">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs capitalize text-gray-500">{user.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={closeMenu} className="rounded-full border border-primary px-4 py-1.5 text-sm font-medium text-primary">
                  Login
                </Link>
                <Link to="/register" onClick={closeMenu} className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-white">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}