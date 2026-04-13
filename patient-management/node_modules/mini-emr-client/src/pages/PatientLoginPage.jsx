import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PatientLoginPage() {
  const navigate = useNavigate();
  const { login, token } = useAuth();
  const [form, setForm] = useState({
    email: "mark@some-email-provider.net",
    password: "Password123!"
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      navigate("/portal");
    }
  }, [navigate, token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await login(form);
      navigate("/portal");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to login.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-layout">
        <section className="login-intro login-intro-pro">
          <div className="login-intro-panel">
            <div className="login-intro-top">
              <p className="eyebrow">Patient care, simplified</p>
              <div className="login-status-pill">Secure access for portal and EMR</div>
            </div>

            <div className="login-brand-row">
              <div className="login-brand-mark">CA</div>
              <div>
                <h1>CareAxis portal</h1>
                <p className="login-lead">
                  Dashboard-first healthcare UI with a calmer, more focused sign-in experience.
                </p>
              </div>
            </div>

            <p className="login-copy">
              A cleaner front page for modern healthcare workflows. Patients can sign in quickly,
              and providers can move into the EMR from a focused, uncluttered entry point.
            </p>

            <div className="login-callouts">
              <article className="login-callout-card">
                <span className="login-feature-kicker">Patient portal</span>
                <strong>Simple sign-in experience</strong>
                <p>Clear access to appointments, prescriptions, and your care summary.</p>
              </article>
              <article className="login-callout-card">
                <span className="login-feature-kicker">Provider access</span>
                <strong>Professional EMR workspace</strong>
                <p>Move directly into patient management from a cleaner home screen.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="login-card login-card-simple login-card-pro">
          <div className="login-card-header">
            <p className="eyebrow">Patient portal</p>
            <h2>Sign in</h2>
            <p className="subtitle">
              Use the seeded sample credentials or a password created in the EMR.
            </p>
          </div>

          <form className="form-grid login-form" onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({ ...current, password: event.target.value }))
                }
                required
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="primary-button login-submit" disabled={submitting}>
              {submitting ? "Signing in..." : "Enter portal"}
            </button>
          </form>

          <div className="login-credentials-card">
            <span className="login-feature-kicker">Sample account</span>
            <strong>mark@some-email-provider.net</strong>
            <p>Password123!</p>
          </div>

          <div className="login-footer-links">
            <a className="ghost-button login-secondary-button" href="/admin">
              Open provider EMR
            </a>
            <p className="login-hint">
              Provider workspace includes patient, appointment, and prescription management.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
