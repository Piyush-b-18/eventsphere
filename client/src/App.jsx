import { Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Home from './pages/public/Home';
import Events from './pages/public/Events';
import EventDetails from './pages/public/EventDetails';
import Placeholder from './pages/public/Placeholder';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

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
          <Route path="/about" element={<Placeholder title="About" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Student only */}
          <Route
            path="/student/registrations"
            element={
              <ProtectedRoute roles={['student']}>
                <Placeholder title="My Registrations" />
              </ProtectedRoute>
            }
          />

          {/* Organizer (admins can see too) */}
          <Route
            path="/organizer"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <Placeholder title="Organizer Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organizer/create"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <Placeholder title="Create Event" />
              </ProtectedRoute>
            }
          />

          {/* Admin only */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <Placeholder title="Admin Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/approve"
            element={
              <ProtectedRoute roles={['admin']}>
                <Placeholder title="Approve Events" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <Placeholder title="Manage Users" />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}