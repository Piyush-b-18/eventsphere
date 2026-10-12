import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

// Usage: <ProtectedRoute roles={['admin']}> ...page... </ProtectedRoute>
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="py-20 text-center text-gray-500">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />; // not logged in
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />; // wrong role
  }
  return children;
}