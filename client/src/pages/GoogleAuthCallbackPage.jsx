import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function GoogleAuthCallbackPage() {
  const { completeSignIn, user } = useAuth();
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
      .catch((error) => {
        setErrorMessage(error.message);
      })
      .finally(() => {
        setIsProcessing(false);
      });
  }, [completeSignIn]);

  if (!isProcessing && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page-stack auth-page-wrap">
      <section className="client-auth-card centered-card">
        <h1>{errorMessage ? "Sign-in failed" : "Completing sign-in"}</h1>
        <p className="client-auth-copy">{errorMessage || "Please wait while we prepare your account."}</p>
      </section>
    </main>
  );
}

export default GoogleAuthCallbackPage;
