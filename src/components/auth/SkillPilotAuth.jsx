import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ThemeToggle } from "../theme/ThemeToggle";
import { toast } from "react-hot-toast";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --auth-bg: #fafafa;
    --auth-card: #ffffff;
    --auth-secondary: #f1f1f1;
    --auth-border: #e7e7e7;
    --auth-text: #191919;
    --auth-text-muted: #7f7f7f;
    --p300: #8357da;
    --p400: #6d49b6;
    --p500: #593c95;
    --p600: #49317a;
    --p200: #a273ff;
    --font-head: 'Space Grotesk', sans-serif;
    --font-mono: 'Space Mono', monospace;
  }

  html.dark {
    --auth-bg: #0c1015;
    --auth-card: #141a23;
    --auth-secondary: #19202b;
    --auth-border: #2e3744;
    --auth-text: #fafafa;
    --auth-text-muted: #a9adb2;
  }

  html, body, #root { height: 100%; }

  .auth-wrap {
    font-family: var(--font-head);
    background: var(--auth-bg);
    color: var(--auth-text);
    min-height: 100vh;
    display: flex;
    position: relative;
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  .theme-toggle-pos {
    position: absolute;
    top: 24px;
    right: 24px;
    z-index: 50;
  }

  /* LEFT */
  .left {
    width: 46%;
    min-height: 100vh;
    background: var(--auth-secondary);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 48px 52px;
    position: relative;
    overflow: hidden;
    border-right: 1px solid var(--auth-border);
    transition: background-color 0.3s ease, border-color 0.3s ease;
  }

  .left::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse 60% 50% at 80% 15%, rgba(131,87,218,0.08) 0%, transparent 70%),
      radial-gradient(ellipse 40% 60% at 5% 90%, rgba(162,115,255,0.03) 0%, transparent 60%);
    pointer-events: none;
  }

  .grid-bg {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    opacity: 0.4;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    position: relative;
    z-index: 2;
  }

  .brand-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--p300), var(--p600));
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .brand-name {
    font-family: var(--font-head);
    font-size: 18px;
    font-weight: 700;
    color: var(--auth-text);
    letter-spacing: -0.5px;
    text-transform: uppercase;
  }

  .brand-name span {
    color: var(--p300);
  }

  .hero { position: relative; z-index: 2; }

  .eyebrow {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 2.5px;
    text-transform: uppercase;
    color: var(--p300);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .eyebrow::before {
    content: '';
    display: block;
    width: 20px;
    height: 1.5px;
    background: var(--p300);
  }

  .headline {
    font-family: var(--font-head);
    font-size: 48px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -2px;
    color: var(--auth-text);
    margin-bottom: 20px;
    text-transform: uppercase;
  }

  .headline .accent {
    color: var(--p300);
    display: block;
  }

  .hero-sub {
    font-size: 14px;
    font-weight: 400;
    color: var(--auth-text-muted);
    line-height: 1.7;
    max-width: 340px;
    margin-bottom: 40px;
    font-family: var(--font-mono);
  }

  .stats { display: flex; gap: 10px; flex-wrap: wrap; }

  .stat-pill {
    background: var(--auth-card);
    border: 1px solid var(--auth-border);
    border-radius: 4px;
    padding: 8px 16px;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: background-color 0.3s ease, border-color 0.3s ease;
  }

  .stat-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--p300); }
  .stat-num { font-size: 13px; font-weight: 700; color: var(--auth-text); letter-spacing: -0.3px; }
  .stat-label { font-size: 11px; font-weight: 400; color: var(--auth-text-muted); font-family: var(--font-mono); }

  .testimonial {
    position: relative;
    z-index: 2;
    background: var(--auth-card);
    border: 1px solid var(--auth-border);
    border-left: 3px solid var(--p400);
    border-radius: 4px;
    padding: 22px 24px;
    max-width: 400px;
    transition: background-color 0.3s ease, border-color 0.3s ease;
  }

  .quote-text {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--auth-text-muted);
    line-height: 1.65;
    margin-bottom: 16px;
  }

  .quote-author { display: flex; align-items: center; gap: 10px; }

  .avatar {
    width: 30px;
    height: 30px;
    border-radius: 4px;
    background: linear-gradient(135deg, var(--p400), var(--p600));
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
    color: #fff;
    letter-spacing: 0.5px;
    font-family: var(--font-head);
  }

  .author-name { font-size: 12px; font-weight: 700; color: var(--auth-text); letter-spacing: 0.3px; text-transform: uppercase; }
  .author-role { font-size: 10px; color: var(--auth-text-muted); opacity: 0.8; font-family: var(--font-mono); }

  /* RIGHT */
  .right {
    width: 54%;
    min-height: 100vh;
    background: var(--auth-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48px 56px;
    position: relative;
    transition: background-color 0.3s ease;
  }

  .right::before {
    content: '';
    position: absolute;
    top: -100px;
    right: -100px;
    width: 350px;
    height: 350px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(131,87,218,0.04) 0%, transparent 70%);
    pointer-events: none;
  }

  .form-wrap {
    width: 100%;
    max-width: 400px;
    position: relative;
    z-index: 2;
    animation: fadeUp 0.5s ease both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .form-tag {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: rgba(131,87,218,0.1);
    border: 1px solid rgba(131,87,218,0.2);
    border-radius: 3px;
    padding: 5px 12px;
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--p300);
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 22px;
  }

  .blink-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--p300);
    animation: blink 2s ease-in-out infinite;
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.2; }
  }

  .form-title {
    font-family: var(--font-head);
    font-size: 38px;
    font-weight: 700;
    letter-spacing: -1.5px;
    text-transform: uppercase;
    color: var(--auth-text);
    line-height: 1.0;
    margin-bottom: 8px;
  }

  .form-title .accent { color: var(--p300); }

  .form-sub {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--auth-text-muted);
    line-height: 1.5;
    margin-bottom: 32px;
  }

  .tabs {
    display: flex;
    background: var(--auth-secondary);
    border: 1px solid var(--auth-border);
    border-radius: 5px;
    padding: 3px;
    margin-bottom: 28px;
    gap: 3px;
  }

  .tab {
    flex: 1;
    padding: 10px;
    font-family: var(--font-head);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    border-radius: 3px;
    border: none;
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
    color: var(--auth-text-muted);
  }

  .tab.active {
    background: var(--auth-card);
    color: var(--auth-text);
    border: 1px solid var(--auth-border);
  }

  .social-row { display: grid; grid-template-columns: 1fr; gap: 10px; margin-bottom: 24px; }

  .social-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 11px 16px;
    background: var(--auth-card);
    border: 1px solid var(--auth-border);
    border-radius: 5px;
    font-family: var(--font-head);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.3px;
    color: var(--auth-text-muted);
    cursor: pointer;
    transition: all 0.2s;
    text-transform: uppercase;
  }

  .social-btn:hover { background: var(--auth-secondary); border-color: var(--auth-border); color: var(--auth-text); }

  .divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
  .div-line { flex: 1; height: 1px; background: var(--auth-border); }
  .div-text { font-family: var(--font-mono); font-size: 10px; color: var(--auth-text-muted); opacity: 0.6; letter-spacing: 1px; text-transform: uppercase; }

  .field { margin-bottom: 16px; }

  .field-label {
    display: block;
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 700;
    color: var(--auth-text-muted);
    margin-bottom: 7px;
    letter-spacing: 1.2px;
    text-transform: uppercase;
  }

  .field-input {
    width: 100%;
    background: var(--auth-card);
    border: 1px solid var(--auth-border);
    border-radius: 5px;
    padding: 12px 14px;
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--auth-text);
    outline: none;
    transition: border-color 0.2s, background 0.2s;
  }

  .field-input::placeholder { color: var(--auth-text-muted); opacity: 0.5; }

  .field-input:focus {
    border-color: var(--p300);
    background: var(--auth-secondary);
  }

  .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .pw-wrap { position: relative; }
  .pw-wrap .field-input { padding-right: 42px; }

  .eye-btn {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    padding: 2px;
    color: var(--auth-text-muted);
    display: flex;
    align-items: center;
    transition: color 0.15s;
  }

  .eye-btn:hover { color: var(--auth-text); }

  .forgot-row { display: flex; justify-content: flex-end; margin-top: -8px; margin-bottom: 16px; }

  .forgot-link {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.5px;
    color: var(--p400);
    text-decoration: none;
    text-transform: uppercase;
    opacity: 0.8;
    transition: opacity 0.15s;
  }

  .forgot-link:hover { opacity: 1; }

  .terms-row { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 20px; margin-top: 6px; }
  .terms-check { width: 14px; height: 14px; margin-top: 2px; accent-color: var(--p400); flex-shrink: 0; border-radius: 2px; }
  .terms-text { font-family: var(--font-mono); font-size: 10px; color: var(--auth-text-muted); line-height: 1.6; letter-spacing: 0.2px; }
  .terms-text a { color: var(--p400); text-decoration: none; }

  .cta-btn {
    width: 100%;
    padding: 14px 24px;
    background: linear-gradient(135deg, var(--p400), var(--p600));
    border: none;
    border-radius: 5px;
    font-family: var(--font-head);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #fff;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: opacity 0.2s, transform 0.15s;
    position: relative;
    overflow: hidden;
  }

  .cta-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(255,255,255,0.08);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .cta-btn:hover::after { opacity: 1; }
  .cta-btn:active { transform: scale(0.99); }
  .cta-btn:disabled { opacity: 0.6; cursor: not-allowed; }

  .switch-line {
    text-align: center;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--auth-text-muted);
    margin-top: 20px;
    letter-spacing: 0.3px;
  }

  .switch-link {
    color: var(--p300);
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: color 0.15s;
  }

  .switch-link:hover { color: var(--p200); }

  .err-msg {
    background: rgba(209, 84, 84, 0.1);
    border: 1px solid rgba(209, 84, 84, 0.2);
    border-radius: 4px;
    padding: 10px 14px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: #f76363;
    margin-bottom: 20px;
    line-height: 1.5;
  }

  @media (max-width: 820px) {
    .left { display: none; }
    .right { width: 100%; }
  }
`;

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const EyeIcon = ({ open }) => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    {open ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-4 0-7.5-2.5-10-8 1.18-2.6 2.86-4.58 4.86-5.86M9.9 4.24A9.12 9.12 0 0 1 12 4c4 0 7.5 2.5 10 8a18.5 18.5 0 0 1-1.71 2.71"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </>
    ) : (
      <>
        <circle cx="12" cy="12" r="3"/>
        <path d="M2 12C4.5 6.5 8 4 12 4s7.5 2.5 10 8c-2.5 5.5-6 8-10 8S4.5 17.5 2 12z"/>
      </>
    )}
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M5 12h14M12 5l7 7-7 7"/>
  </svg>
);

const LayersIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
    <path d="M12 2L3 7l9 5 9-5-9-5z"/>
    <path d="M3 12l9 5 9-5"/>
    <path d="M3 17l9 5 9-5"/>
  </svg>
);

export function SkillPilotAuth() {
  const {
    signInWithGoogle,
    loginWithEmail,
    signUpWithEmail,
    isOnboardingComplete,
  } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("signin");
  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Input states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Password strength checker state
  const [pwStrength, setPwStrength] = useState({ score: 0, level: "Weak", color: "bg-red-500", feedback: [] });

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (!val) {
      setPwStrength({ score: 0, level: "Weak", color: "bg-red-500", feedback: [] });
      return;
    }
    const feedback = [];
    let score = 0;

    // Check uppercase
    if (/[A-Z]/.test(val)) score++;
    else feedback.push("uppercase letter");

    // Check lowercase
    if (/[a-z]/.test(val)) score++;
    else feedback.push("lowercase letter");

    // Check number
    if (/[0-9]/.test(val)) score++;
    else feedback.push("number");

    // Check special character
    if (/[^A-Za-z0-9]/.test(val)) score++;
    else feedback.push("special character");

    // Check min length
    if (val.length >= 8) score++;
    else feedback.push("8+ characters");

    let level = "Weak";
    let color = "bg-red-500";
    if (score === 5) {
      level = "Strong";
      color = "bg-green-500";
    } else if (score >= 3) {
      level = "Medium";
      color = "bg-yellow-500";
    }

    setPwStrength({ score, level, color, feedback });
  };

  const isSignin = tab === "signin";

  const handleTabChange = (targetTab) => {
    setTab(targetTab);
    setError("");
  };

  // After any successful auth, route based on onboarding status
  const routeAfterAuth = (isNewUser = false) => {
    if (isNewUser || !isOnboardingComplete) {
      navigate("/onboarding", { replace: true });
    } else {
      navigate("/curriculum", { replace: true });
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");
    try {
      const firebaseUser = await signInWithGoogle();
      toast.success("Welcome back! 🚀");
      // Check if this user has completed onboarding via localStorage
      const hasOnboarded =
        localStorage.getItem(`onboarding_complete_${firebaseUser.uid}`) === "true";
      if (hasOnboarded) {
        navigate("/curriculum", { replace: true });
      } else {
        navigate("/onboarding", { replace: true });
      }
    } catch (err) {
      if (err.message) setError(err.message); // empty message = user closed popup (silent)
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignin) {
        if (!email || !password) throw new Error("Please fill in your email and password.");
        const firebaseUser = await loginWithEmail(email, password);
        toast.success("Login successful! Welcome back 👋");
        const hasOnboarded =
          localStorage.getItem(`onboarding_complete_${firebaseUser.uid}`) === "true";
        if (hasOnboarded) {
          navigate("/curriculum", { replace: true });
        } else {
          navigate("/onboarding", { replace: true });
        }
      } else {
        // Sign Up
        if (!firstName.trim()) throw new Error("Please enter your first name.");
        if (!lastName.trim()) throw new Error("Please enter your last name.");
        if (!email.trim()) throw new Error("Please enter a valid email address.");
        if (!password) throw new Error("Please create a password.");
        if (!termsAccepted) throw new Error("You must agree to the Terms of Service to continue.");
        if (password.length < 6) throw new Error("Password must be at least 6 characters.");
        if (pwStrength.score < 3) throw new Error("Please use a stronger password (Medium or above).");

        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        await signUpWithEmail(email, password, fullName);
        toast.success("Account created! Let\'s set up your learning path 🎉");
        // New users always go to onboarding
        navigate("/onboarding", { replace: true });
      }
    } catch (err) {
      if (err.message) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="auth-wrap">
        
        {/* Global Floating Theme Switcher */}
        <div className="theme-toggle-pos">
          <ThemeToggle />
        </div>

        {/* LEFT PANEL */}
        <div className="left">
          <div className="grid-bg" />

          <div className="brand">
            <div className="brand-icon"><LayersIcon /></div>
            <span className="brand-name">Skill<span>Pilot</span></span>
          </div>

          <div className="hero">
            <div className="eyebrow">Adaptive Learning Platform</div>
            <h1 className="headline">
              Build skills
              <span className="accent">that ship.</span>
            </h1>
            <p className="hero-sub">
              AI builds your roadmap, curates resources daily, and tracks every milestone — zero fluff, all progress.
            </p>
            <div className="stats">
              <div className="stat-pill">
                <div className="stat-dot" />
                <span className="stat-num">50+</span>
                <span className="stat-label">Skills</span>
              </div>
              <div className="stat-pill">
                <div className="stat-dot" />
                <span className="stat-num">AI-first</span>
                <span className="stat-label">Personalized</span>
              </div>
              <div className="stat-pill">
                <div className="stat-dot" />
                <span className="stat-num">Free</span>
                <span className="stat-label">To start</span>
              </div>
            </div>
          </div>

          <div className="testimonial">
            <p className="quote-text">
              "Went from zero to landing a frontend job in 6 weeks. Daily missions + AI tutor felt like having a real mentor."
            </p>
            <div className="quote-author">
              <div className="avatar">AR</div>
              <div>
                <div className="author-name">Aryan Rao</div>
                <div className="author-role">frontend dev · hired via skillpilot</div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="right">
          <div className="form-wrap">

            <h2 className="form-title">
              {isSignin ? <>Welcome<br /><span className="accent">Back.</span></> : <>Start Your<br /><span className="accent">Journey.</span></>}
            </h2>
            <p className="form-sub">
              {isSignin ? "Sign in to continue your learning path" : "Join thousands building real skills daily"}
            </p>

            <div className="tabs">
              <button 
                type="button"
                className={`tab ${isSignin ? "active" : ""}`} 
                onClick={() => handleTabChange("signin")}
              >
                Sign In
              </button>
              <button 
                type="button"
                className={`tab ${!isSignin ? "active" : ""}`} 
                onClick={() => handleTabChange("signup")}
              >
                Create Account
              </button>
            </div>

            {error && <div className="err-msg">{error}</div>}

            <button 
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="social-btn cursor-pointer" 
              style={{width:'100%', padding:'13px 20px', fontSize:'13px', letterSpacing:'0.5px'}}
            >
              <GoogleIcon /> Continue with Google
            </button>

            <div className="divider">
              <div className="div-line" />
              <span className="div-text">or email</span>
              <div className="div-line" />
            </div>

            <form onSubmit={handleFormSubmit}>
              {/* SIGN IN FORM */}
              {isSignin && (
                <>
                  <div className="field">
                    <label className="field-label" htmlFor="si-email">Email Address</label>
                    <input 
                      className="field-input" 
                      type="email" 
                      id="si-email" 
                      placeholder="you@example.com" 
                      autoComplete="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="si-pass">Password</label>
                    <div className="pw-wrap">
                      <input 
                        className="field-input" 
                        type={showPass ? "text" : "password"} 
                        id="si-pass" 
                        placeholder="••••••••" 
                        autoComplete="current-password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button 
                        type="button" 
                        className="eye-btn" 
                        onClick={() => setShowPass(!showPass)} 
                        aria-label="Toggle password"
                      >
                        <EyeIcon open={showPass} />
                      </button>
                    </div>
                  </div>

                  <div className="forgot-row">
                    <a href="#" className="forgot-link">Forgot password?</a>
                  </div>

                  <button type="submit" disabled={loading} className="cta-btn">
                    {loading ? "Signing In..." : "Sign In"} <ArrowIcon />
                  </button>

                  <p className="switch-line">
                    No account?{" "}
                    <span className="switch-link" onClick={() => handleTabChange("signup")}>Create one free</span>
                  </p>
                </>
              )}

              {/* SIGN UP FORM */}
              {!isSignin && (
                <>
                  <div className="field-row">
                    <div className="field">
                      <label className="field-label" htmlFor="su-fname">First Name</label>
                      <input 
                        className="field-input" 
                        type="text" 
                        id="su-fname" 
                        placeholder="Aryan" 
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div className="field">
                      <label className="field-label" htmlFor="su-lname">Last Name</label>
                      <input 
                        className="field-input" 
                        type="text" 
                        id="su-lname" 
                        placeholder="Rao" 
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="su-email">Email Address</label>
                    <input 
                      className="field-input" 
                      type="email" 
                      id="su-email" 
                      placeholder="you@example.com" 
                      autoComplete="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="su-pass">Password</label>
                    <div className="pw-wrap">
                      <input 
                        className="field-input" 
                        type={showPass2 ? "text" : "password"} 
                        id="su-pass" 
                        placeholder="Min. 8 characters" 
                        autoComplete="new-password" 
                        value={password}
                        onChange={(e) => handlePasswordChange(e.target.value)}
                      />
                      <button 
                        type="button" 
                        className="eye-btn" 
                        onClick={() => setShowPass2(!showPass2)} 
                        aria-label="Toggle password"
                      >
                        <EyeIcon open={showPass2} />
                      </button>
                    </div>
                    {/* Password Strength UI */}
                    {password && (
                      <div className="mt-3 space-y-2 font-mono text-[10px] text-auth-text-muted" style={{ opacity: 0.9 }}>
                        <div className="flex justify-between items-center font-bold text-xs uppercase tracking-wide">
                          <span>Password Strength: <strong style={{ color: pwStrength.level === 'Strong' ? '#10B981' : pwStrength.level === 'Medium' ? '#F59E0B' : '#EF4444' }}>{pwStrength.level}</strong></span>
                          <span>{pwStrength.score}/5 criteria</span>
                        </div>
                        {/* Bar */}
                        <div className="h-1.5 w-full bg-border-primary rounded-full overflow-hidden relative">
                          <div 
                            className="h-full transition-all duration-500"
                            style={{ 
                              width: `${(pwStrength.score / 5) * 100}%`,
                              backgroundColor: pwStrength.level === 'Strong' ? '#10B981' : pwStrength.level === 'Medium' ? '#F59E0B' : '#EF4444'
                            }} 
                          />
                        </div>
                        {/* Rules feedback */}
                        {pwStrength.feedback.length > 0 ? (
                          <div className="text-[10px] text-auth-text-muted opacity-80 space-y-1">
                            <p>Needs: {pwStrength.feedback.join(", ")}</p>
                          </div>
                        ) : (
                          <div className="text-[10px] text-green-500 opacity-90 font-bold">
                            ✓ All criteria met!
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="terms-row">
                    <input 
                      className="terms-check cursor-pointer" 
                      type="checkbox" 
                      id="terms" 
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                    />
                    <label className="terms-text" htmlFor="terms">
                      I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>. Ready to build real skills.
                    </label>
                  </div>

                  <button type="submit" disabled={loading} className="cta-btn">
                    {loading ? "Creating Account..." : "Create Account"} <ArrowIcon />
                  </button>

                  <p className="switch-line">
                    Have an account?{" "}
                    <span className="switch-link" onClick={() => handleTabChange("signin")}>Sign in</span>
                  </p>
                </>
              )}
            </form>

          </div>
        </div>
      </div>
    </>
  );
}
