import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="auth-page">
        <div className="auth-card auth-card--status" role="status" aria-live="polite">
          <p className="auth-eyebrow">AUTHENTICATION</p>
          <h1>Verifying your session...</h1>
          <p className="auth-subtitle">Please wait while we restore your account.</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export default ProtectedRoute;
