import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {
  const { isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="auth-loading">Checking admin access...</div>;
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/auth" replace />;
  }

  return children;
}

export default ProtectedRoute;
