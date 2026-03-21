import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GoogleAuthCallbackPage() {
  const { completeSignIn, signOut, user } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setErrorMessage("Google sign-in did not return a token");
      setIsProcessing(false);
      return;
    }

    completeSignIn(token)
      .then((profile) => {
        if (profile.role !== "admin") {
          signOut();
          throw new Error("This Google account does not have admin access");
        }
      })
      .catch((error) => {
        setErrorMessage(error.message);
      })
      .finally(() => {
        setIsProcessing(false);
      });
  }, [completeSignIn, signOut]);

  if (!isProcessing && user?.role === "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <section className="auth-shell">
      <div className="auth-card auth-status-card">
        <h1>{errorMessage ? "Sign-in failed" : "Completing Google sign-in"}</h1>
        <p>{errorMessage || "Please wait while we verify your admin account."}</p>
      </div>
    </section>
  );
}

export default GoogleAuthCallbackPage;
