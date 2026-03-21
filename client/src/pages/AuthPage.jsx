import { useState } from "react";
import { getGoogleSignInURL, loginClient, signupClient } from "../api/auth";
import { useAuth } from "../context/AuthContext";

const initialFormState = {
  name: "",
  email: "",
  password: "",
};

function AuthPage() {
  const { completeSignIn } = useAuth();
  const [mode, setMode] = useState("login");
  const [formState, setFormState] = useState(initialFormState);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((currentState) => ({ ...currentState, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("");
    setIsSubmitting(true);

    try {
      const data =
        mode === "login"
          ? await loginClient({
              email: formState.email,
              password: formState.password,
            })
          : await signupClient({
              name: formState.name,
              email: formState.email,
              password: formState.password,
            });

      await completeSignIn(data.accessToken);
      window.location.href = "/";
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-stack auth-page-wrap">
      <section className="client-auth-card">
        <p className="eyebrow">Account</p>
        <h1>{mode === "login" ? "Sign in to continue shopping" : "Create your account"}</h1>
        <p className="client-auth-copy">
          Use email or Google. Any Google signup here will appear in the admin users panel.
        </p>

        <div className="client-auth-toggle">
          <button
            className={mode === "login" ? "is-active" : ""}
            type="button"
            onClick={() => setMode("login")}
          >
            Log in
          </button>
          <button
            className={mode === "signup" ? "is-active" : ""}
            type="button"
            onClick={() => setMode("signup")}
          >
            Sign up
          </button>
        </div>

        <form className="client-auth-form" onSubmit={handleSubmit}>
          {mode === "signup" ? (
            <label>
              <span>Name</span>
              <input name="name" value={formState.name} onChange={handleChange} required />
            </label>
          ) : null}

          <label>
            <span>Email</span>
            <input
              name="email"
              type="email"
              value={formState.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              name="password"
              type="password"
              value={formState.password}
              onChange={handleChange}
              required
            />
          </label>

          {statusMessage ? <div className="notice">{statusMessage}</div> : null}

          <button className="cta-link auth-cta" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>

          <button className="client-google-button" onClick={() => (window.location.href = getGoogleSignInURL())} type="button">
            <span className="google-mark">G</span>
            <span>Continue with Google</span>
          </button>
        </form>
      </section>
    </main>
  );
}

export default AuthPage;
