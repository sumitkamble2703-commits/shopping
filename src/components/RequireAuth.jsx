import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../auth-client.js';

// Wrap a page to require sign-in; sends the user back here afterwards.
export default function RequireAuth({ children }) {
  const { data: session, isPending } = useSession();
  const { pathname } = useLocation();
  if (isPending) return <p className="empty">Loading…</p>;
  if (!session) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  return children;
}
