import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  if (!user) {
    const loginPath = requireAdmin ? '/login?role=admin' : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  // Restrict Admin Portal to authorized Administrator only
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
