import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

/**
 * Keeps non-admins off the admin page. This is for convenience only: every
 * admin read and write is checked again by the database.
 */
export default function AdminRoute({ children }) {
  const { isAdmin, profileLoading } = useAuth();
  return (
    <ProtectedRoute>
      {profileLoading ? (
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
        </div>
      ) : isAdmin ? children : <Navigate to="/" replace />}
    </ProtectedRoute>
  );
}
