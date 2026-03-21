import { useMemo, useState } from "react";
import { getGoogleSignInURL, loginAdmin, signupAdmin } from "../api/auth";
import { useAuth } from "../context/AuthContext";

const initialFormState = {
  name: "",
  email: "",
  password: "",
};

function AuthCard() {
  const { completeSignIn, signOut } = useAuth();
  const [mode, setMode] = useState("login");
  const [formState, setFormState] = useState(initialFormState);
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(() => {
    return mode === "login" ? "Log in to your account" : "Create your admin account";
  }, [mode]);

  const subtitle = useMemo(() => {
    return mode === "login"
      ? "Welcome back! Please enter your details."
      : "Create credentials to access the admin workspace.";
  }, [mode]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormState((currentState) => ({
      ...currentState,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("");
    setIsSubmitting(true);

    try {
      const data =
        mode === "login"
          ? await loginAdmin({
              email: formState.email,
              password: formState.password,
            })
          : await signupAdmin({
              name: formState.name,
              email: formState.email,
              password: formState.password,
            });

      const profile = await completeSignIn(data.accessToken);

      if (profile.role !== "admin") {
        signOut();
        throw new Error("This account does not have admin access");
      }
    } catch (error) {
      setStatusMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = () => {
    window.location.href = getGoogleSignInURL();
  };

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <div className="auth-copy">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="auth-toggle">
          <button
            className={mode === "signup" ? "is-active" : ""}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
          <button
            className={mode === "login" ? "is-active" : ""}
            onClick={() => setMode("login")}
            type="button"
          >
            Log in
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "signup" ? (
            <label>
              <span>Name</span>
              <input
                name="name"
                placeholder="Enter your name"
                value={formState.name}
                onChange={handleChange}
                required
              />
            </label>
          ) : null}

          <label>
            <span>Email</span>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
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
              placeholder="Enter your password"
              value={formState.password}
              onChange={handleChange}
              required
            />
          </label>

          <div className="auth-row">
            <label className="checkbox-row">
              <input type="checkbox" />
              <span>Remember for 30 days</span>
            </label>

            <button className="text-link" type="button">
              Forgot password
            </button>
          </div>

          {statusMessage ? <div className="auth-message">{statusMessage}</div> : null}

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>

          <button className="google-button" onClick={handleGoogleSignIn} type="button">
            <span className="google-mark">G</span>
            <span>Sign in with Google</span>
          </button>
        </form>

        <p className="auth-footnote">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            className="text-link inline-link"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            type="button"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </section>
  );
}

export default AuthCard;
