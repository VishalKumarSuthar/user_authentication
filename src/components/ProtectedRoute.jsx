import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <main className="page container">
        <div className="state-panel" role="status">
          <span className="spinner" aria-hidden="true" />
          <h2>Checking your session</h2>
          <p>Please wait while we restore your account details.</p>
        </div>
      </main>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
