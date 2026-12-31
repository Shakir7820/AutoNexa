import { useState } from "react";
import { Link } from "react-router-dom";
import "./SignUp.css";

// Photo by Dextar Studio on Unsplash (free under the Unsplash License)
const photo = "https://images.unsplash.com/photo-1771340012319-0b4fca008b54?fm=jpg&q=75&w=1600&auto=format&fit=crop";

const FIELDS = [
  { name: "fullName", label: "Full name", type: "text", autoComplete: "name" },
  { name: "garage", label: "Garage name", type: "text", autoComplete: "organization" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", wide: true },
  { name: "mobile", label: "Mobile number", type: "tel", autoComplete: "tel", pattern: "[0-9]{10}", title: "Enter a 10-digit mobile number", wide: true },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 8 },
  { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
];

const check = (name, data) => {
  const v = data[name] || "";
  if (!v.trim()) return "This field is required";
  if (name === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Enter a valid email address";
  if (name === "mobile" && v.length !== 10) return "Enter a 10-digit mobile number";
  if (name === "password" && v.length < 8) return "Use at least 8 characters";
  if (name === "confirm" && v !== data.password) return "Passwords do not match";
  return "";
};

const SignUp = () => {
  const [touched, setTouched] = useState({});
  const [data, setData] = useState({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const filled = FIELDS.filter((f) => !check(f.name, data)).length;
  const pass = data.password || "";
  const strength = !pass ? 0 : Math.max(1, [pass.length >= 8, /[A-Z]/.test(pass), /\d/.test(pass), /[^A-Za-z0-9]/.test(pass)].filter(Boolean).length);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: name === "mobile" ? value.replace(/\D/g, "").slice(0, 10) : value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(FIELDS.map((f) => [f.name, true])));
    if (filled < FIELDS.length) return setError("Please correct the highlighted fields.");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/api/signup/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: data.fullName,
          garage_name: data.garage,
          email: data.email.trim().toLowerCase(),
          mobile: data.mobile,
          password: data.password,
        }),
      });
      if (!res.ok) {
        const errors = await res.json();
        return setError(
          Object.entries(errors)
            .map(([field, messages]) => `${field}: ${[].concat(messages).join(" ")}`)
            .join(" | ")
        );
      }
      setDone(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="su-page">
      <Link to="/" className="su-back">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        Back
      </Link>

      <aside className="su-photo">
        <div className="su-img" style={{ backgroundImage: `url(${photo})` }} />
        <div className="su-caption">
          <h2>AutoNexa</h2>
          <p>Manage your entire garage from one place.</p>
        </div>
      </aside>

      <main className="su-main">
        {done ? (
          <div className="su-card su-done" role="status">
            <svg viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="24" />
              <path d="M15 27l8 8 15-17" />
            </svg>
            <h1>Account created</h1>
            <p>You can now log in to your garage.</p>
            <Link to="/login">Go to Login</Link>
          </div>
        ) : (
          <form className={`su-card ${error ? "shake" : ""}`} onSubmit={handleSubmit} noValidate>
            <h1>Create your account</h1>
            <div className="su-progress">
              <span style={{ width: `${(filled / FIELDS.length) * 100}%` }} />
            </div>

            <div className="su-grid">
              {FIELDS.map(({ label, wide, type, ...field }, i) => (
                <label key={field.name} className={wide ? "wide" : ""} style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                  <input {...field} type={type === "password" && show ? "text" : type} placeholder=" " required value={data[field.name] || ""} onChange={handleChange} onBlur={() => setTouched({ ...touched, [field.name]: true })} aria-invalid={Boolean(touched[field.name] && check(field.name, data))} />
                  <span>{label}</span>
                  {type === "password" && (
                    <button type="button" className="su-eye" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
                      <svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{show && <path d="M4 4l16 16" />}</svg>
                    </button>
                  )}
                  {touched[field.name] && check(field.name, data) && <small>{check(field.name, data)}</small>}
                </label>
              ))}
            </div>

            <div className="su-strength" data-level={strength}>
              {[1, 2, 3, 4].map((n) => <i key={n} className={n <= strength ? "on" : ""} />)}
              <small>{pass ? ["Weak", "Weak", "Fair", "Good", "Strong"][strength] : "Use 8 or more characters"}</small>
            </div>

            {error && <p className="su-error" role="alert">{error}</p>}
            <button type="submit" className="su-submit" disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </button>
            <Link to="/">Back to home</Link>
          </form>
        )}
      </main>
    </div>
  );
};

export default SignUp;