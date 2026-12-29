import { useState } from "react";
import { Link } from "react-router-dom";
import workshopImage from "../assets/images/workshop-hero.jpg";
import "./SignUp.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email.trim().toLowerCase(), password }),
      });
      if (res.status === 401) return setError("Incorrect email or password.");
      if (!res.ok) return setError("Login failed. Please try again.");
      const { access, refresh } = await res.json();
      sessionStorage.setItem("access", access);
      sessionStorage.setItem("refresh", refresh);
      setDone(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="su-page">
      <Link to="/" className="su-back">← Back</Link>

      <aside className="su-photo">
        <div className="su-img" style={{ backgroundImage: `url(${workshopImage})` }} />
        <div className="su-caption">
          <h2>AutoNexa</h2>
          <p>Welcome back to your garage.</p>
        </div>
      </aside>

      <main className="su-main">
        {done ? (
          <div className="su-card su-done" role="status">
            <h1>Login successful</h1>
            <Link to="/">Back to home</Link>
          </div>
        ) : (
          <form className={`su-card ${error ? "shake" : ""}`} onSubmit={handleSubmit}>
            <h1>Login to your account</h1>
            <div className="su-grid">
              <label className="wide">
                <input type="email" placeholder=" " autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                <span>Email address</span>
              </label>
              <label className="wide" style={{ animationDelay: ".15s" }}>
                <input type={show ? "text" : "password"} name="password" placeholder=" " autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                <span>Password</span>
                <button type="button" className="su-eye" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
                  <svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{show && <path d="M4 4l16 16" />}</svg>
                </button>
              </label>
            </div>
            {error && <p className="su-error" role="alert">{error}</p>}
            <button type="submit" className="su-submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
            <Link to="/signup">Create a new account</Link>
          </form>
        )}
      </main>
    </div>
  );
};

export default Login;