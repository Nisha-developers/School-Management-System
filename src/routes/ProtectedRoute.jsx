import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useExamModeStore } from '../store/useExamModeStore';
import { restoreSession } from '../utils/session';
import { loadExamMode, lockedRedirect } from '../utils/examMode';
import { BrandedLoader } from '../components/common/Spinner';

const Loading = () => (
  <BrandedLoader message="Restoring your session…" appName="CBT" />
);

// Wrap any route that needs a logged-in admin or student.
// allowedRoles e.g. ['admin', 'super_admin'] or ['student'].
export default function ProtectedRoute({
  children,
  allowedRoles,
  unauthenticatedPath,
  unauthorizedPath,
}) {
  const { user, status } = useAuthStore();
  const { mode, loaded, examKioskActive } = useExamModeStore();
  const { pathname } = useLocation();
  const loginPath = allowedRoles?.includes('student') ? '/student/login' : '/login';
  const isStudent = user?.role === 'student';
  const isDashboardPath = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  // First visit / page reload: try to restore the session from the refresh cookie.
  useEffect(() => {
    if (status === 'idle') restoreSession();
  }, [status]);

  useEffect(() => {
    if (status === 'authenticated' && isStudent && !loaded) loadExamMode();
  }, [status, isStudent, loaded]);

  if (status === 'idle' || status === 'checking') return <Loading />;
  if (status !== 'authenticated' || !user) {
    return <Navigate to={unauthenticatedPath || loginPath} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={unauthorizedPath || loginPath} replace />;
  }
  if (isDashboardPath && examKioskActive) {
    return <Navigate to="/error" replace />;
  }

  if (isStudent) {
    if (!loaded) return <Loading />;
    const target = lockedRedirect(mode, pathname);
    if (target) return <Navigate to={target} replace />;
  }
  return children;
}