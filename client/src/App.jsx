import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';

import Home from './pages/public/Home';
import Events from './pages/public/Events';
import EventDetails from './pages/public/EventDetails';
import About from './pages/public/About';
import NotFound from './pages/public/NotFound';
import Placeholder from './pages/public/Placeholder';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MyRegistrations from './pages/student/MyRegistrations';

import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import CreateEvent from './pages/organizer/CreateEvent';
import EditEvent from './pages/organizer/EditEvent';
import Participants from './pages/organizer/Participants';

import AdminDashboard from './pages/admin/AdminDashboard';
import ApproveEvents from './pages/admin/ApproveEvents';

const studentOnly = (page) => (
  <ProtectedRoute roles={['student']}>{page}</ProtectedRoute>
);

const organizerOnly = (page) => (
  <ProtectedRoute roles={['organizer', 'admin']}>{page}</ProtectedRoute>
);

const adminOnly = (page) => (
  <ProtectedRoute roles={['admin']}>{page}</ProtectedRoute>
);

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student */}
          <Route
            path="/student/registrations"
            element={studentOnly(<MyRegistrations />)}
          />

          {/* Organizer (admins can use these too) */}
          <Route
            path="/organizer"
            element={organizerOnly(<OrganizerDashboard />)}
          />
          <Route
            path="/organizer/create"
            element={organizerOnly(<CreateEvent />)}
          />
          <Route
            path="/organizer/edit/:id"
            element={organizerOnly(<EditEvent />)}
          />
          <Route
            path="/organizer/participants/:id"
            element={organizerOnly(<Participants />)}
          />

          {/* Admin only */}
          <Route path="/admin" element={adminOnly(<AdminDashboard />)} />
          <Route
            path="/admin/approve"
            element={adminOnly(<ApproveEvents />)}
          />
          <Route
            path="/admin/users"
            element={adminOnly(<Placeholder title="Manage Users" />)}
          />

          {/* Catch-all route: must be last */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}