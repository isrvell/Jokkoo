import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    // A failed Google/GitHub sign-in comes back here with the reason in the URL.
    // Pass it on so the login page can show it instead of failing silently.
    const params = new URLSearchParams(location.hash.slice(1) || location.search);
    const authError = params.get('error_description') || params.get('error') || '';
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search, authError }} />;
  }
  return children;
}
