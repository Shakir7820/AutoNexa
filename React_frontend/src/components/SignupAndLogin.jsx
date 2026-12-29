import workshopImage from "../assets/images/workshop-hero.jpg";
import "./SignupAndLogin.css";

// Apni garage ki services ke hisaab se badal sakte ho
const FEATURES = ["Job cards", "Service booking", "Spare parts stock", "Billing", "Vehicle history", "Mechanic tracking"];

const SignupAndLogin = ({ onLogin, onSignUp }) => {
  // Mouse ke saath background halka sa hilta hai
  const handleMove = (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    e.currentTarget.style.setProperty("--mx", x.toFixed(3));
    e.currentTarget.style.setProperty("--my", y.toFixed(3));
  };

  return (
    <div className="landing-page" onMouseMove={handleMove}>
      <div className="bg" style={{ backgroundImage: `url(${workshopImage})` }} />
      <div className="shade" />
      <div className="sparks" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i * 0.7) % 6}s`,
              animationDuration: `${4 + (i % 5)}s`,
            }}
          />
        ))}
      </div>

      <header className="brand">AutoNexa</header>

      <main className="hero">
        <div className="copy">
          <h1>
            <span className="line"><span>Welcome to</span></span>
            <span className="line"><span>AutoNexa Software</span></span>
          </h1>
          <p>Smart Garage Management Platform</p>
          <div className="actions">
            <button type="button" className="btn primary" onClick={onSignUp}>Sign Up</button>
            <button type="button" className="btn ghost" onClick={onLogin}>Login</button>
          </div>
        </div>

        <svg className="gauge" viewBox="0 0 200 200" aria-hidden="true">
          <circle className="ring spin" cx="100" cy="100" r="94" />
          <circle className="track" cx="100" cy="100" r="78" pathLength="360" />
          <circle className="fill" cx="100" cy="100" r="78" pathLength="360" />
          <circle className="ticks" cx="100" cy="100" r="64" pathLength="270" />
          <g className="needle">
            <path d="M97 100 L100 34 L103 100 Z" />
          </g>
          <circle className="hub" cx="100" cy="100" r="9" />
        </svg>
      </main>

      <div className="ticker">
        <div className="ticker-track">
          {[...FEATURES, ...FEATURES].map((f, i) => (
            <span key={i} aria-hidden={i >= FEATURES.length}>{f}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SignupAndLogin;