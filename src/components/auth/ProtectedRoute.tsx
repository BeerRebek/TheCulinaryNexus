import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import type { UserRole } from '../../store/useAuthStore';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children?: React.ReactNode;
}

export default function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    // If not logged in, bounce to login page
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Authorized but lacking correct specific role assignment.
    // Bounce them to their designated landing zones.
    if (user.role === 'chef') return <Navigate to="/kds" replace />;
    if (user.role === 'manager') return <Navigate to="/pos" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    
    // Total fallback
    return <Navigate to="/login" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
