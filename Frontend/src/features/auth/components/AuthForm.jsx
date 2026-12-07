import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import Brand from "../../../components/Brand.jsx";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import ThemeSelect from "../../../components/ThemeSelect.jsx";
import { useAuth } from "../hooks/useAuth.js";
import "../auth.form.scss";

export default function AuthForm({ register = false }) {
  const { loading, handleLogin, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (submittingRef.current) return;

    const credentials = Object.fromEntries(new FormData(event.currentTarget));
    submittingRef.current = true;
    setSubmitting(true);
    setError("");

    try {
      await (register ? handleRegister(credentials) : handleLogin(credentials));
      navigate("/");
    } catch (error) {
      setError(error.status === 400 || error.status === 401
        ? register ? "Check your details or sign in if you already have an account." : "Check your email and password and try again."
        : "The request could not be completed. Try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-main" aria-labelledby="auth-title">
        <header className="auth-header">
          <Brand to={register ? "/register" : "/login"} />
          <ThemeSelect />
        </header>
        <div className="auth-form">
          <h1 id="auth-title">{register ? "Create your account" : "Welcome back"}</h1>
          <p className="muted">{register ? "Build an interview plan for your next role." : "Sign in to pick up where you left off."}</p>
          <form onSubmit={submit}>
            {register && (
              <div className="field">
                <label htmlFor="username">Username</label>
                <input id="username" name="username" autoComplete="username" required />
              </div>
            )}
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="password-field">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required
                  autoComplete={register ? "new-password" : "current-password"} />
                <button type="button" className="icon-button" aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}>
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
                </button>
              </div>
            </div>
            {error && <Status error>{error}</Status>}
            <button type="submit" className="button button--primary" disabled={loading || submitting}>
              {submitting && <span className="spinner" aria-hidden="true" />}
              {submitting ? (register ? "Creating account…" : "Signing in…") : (register ? "Create account" : "Sign in")}
            </button>
          </form>
          <p className="auth-switch muted">
            {register ? "Already have an account? " : "New to InterviewIQ? "}
            <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link>
          </p>
        </div>
      </section>
      <aside className="auth-preview" aria-labelledby="auth-preview-title">
        <div className="auth-preview__inner">
          <h2 id="auth-preview-title">Prepare for the role you want.</h2>
          <p>Use the job description and your experience to build a focused practice plan.</p>
          <ul className="preview-list">
            <li><Icon name="chat" /> Role-specific practice questions</li>
            <li><Icon name="target" /> Match score and skill gaps</li>
            <li><Icon name="route" /> A day-by-day preparation roadmap</li>
          </ul>
        </div>
      </aside>
    </main>
  );
}
