import { Navigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../context/AuthContext";

function AuthPage() {
  const { user } = useAuth();

  if (user?.role === "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <AuthCard />;
}

export default AuthPage;
