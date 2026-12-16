import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase, type AppRole } from "./lib/supabase";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let active = true;
    const loadRole = async (userId: string) => {
      const { data, error } = await client
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .maybeSingle();
      if (!active) return;
      if (error) {
        console.error("Could not load account role.", error);
        setRole(null);
      } else {
        setRole((data?.role as AppRole | undefined) ?? null);
      }
      setLoading(false);
    };

    void client.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) console.error("Could not restore the signed-in session.", error);
      setSession(data.session);
      if (data.session?.user) void loadRole(data.session.user.id);
      else setLoading(false);
    });

    const { data: authListener } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        window.setTimeout(() => void loadRole(nextSession.user.id), 0);
      } else {
        setRole(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/workspace"
        element={
          loading ? (
            <Loading />
          ) : session ? (
            <WorkspacePage role={role} email={session.user.email ?? ""} />
          ) : (
            <Navigate to="/auth" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function LandingPage() {
  return (
    <main className="landing-page">
      <header className="site-header">
        <Brand />
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#for-you">For you</a>
        </nav>
        <div className="header-actions">
          <Link className="button button-quiet" to="/auth">Log in</Link>
          <Link className="button button-primary" to="/auth?mode=signup">Create account <ArrowRight size={16} /></Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> A more thoughtful way to hire</p>
          <h1>Find work that fits.<br /><span>People who fit.</span></h1>
          <p className="hero-description">
            Clearer matches for job seekers. Better shortlists for employers. The final choice always stays human.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary button-large" to="/auth?mode=signup">Get started <ArrowRight size={17} /></Link>
            <a className="button button-outline button-large" href="#how-it-works">See how it works</a>
          </div>
          <p className="trust-line"><ShieldCheck size={17} /> Your profile. Your visibility. Your choice.</p>
        </div>
        <MatchCard />
      </section>

      <section className="principles" aria-label="Platform principles">
        <span>Built for better conversations</span><i />
        <strong>Explainable matches</strong><i />
        <strong>Privacy-first profiles</strong><i />
        <strong>People make the decisions</strong>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-intro">
          <p className="eyebrow"><span className="eyebrow-dot" /> Simple by design</p>
          <h2>Less guessing.<br /><span>More good fits.</span></h2>
          <p>We turn your experience and job requirements into clear comparisons, without making the decision for you.</p>
        </div>
        <div className="steps">
          <Step number="01" title="Build your profile" text="Add your skills, experience and what matters in your next role. Review every detail." />
          <Step number="02" title="See the fit" text="Compare your profile with real job requirements. See where you align and where there may be a gap." />
          <Step number="03" title="Choose your next step" text="Save, apply, shortlist or schedule a conversation. People stay in charge at every step." />
        </div>
      </section>

      <section className="audiences" id="for-you">
        <AudienceCard
          title="For job seekers"
          heading={<>Your next opportunity,<br />with more clarity.</>}
          text="Find relevant roles, understand why they fit, and choose what employers can see."
          linkText="Build your profile"
          role="job_seeker"
        />
        <AudienceCard
          title="For employers"
          heading={<>Better candidates.<br />Thoughtful decisions.</>}
          text="Describe what a role needs, review understandable matches, and build a stronger shortlist."
          linkText="Find your next hire"
          role="employer"
        />
      </section>

      <footer className="site-footer">
        <Brand />
        <p>Match estimates are a guide, not a guarantee. Hiring decisions belong to people.</p>
        <Link to="/auth">Sign in <ArrowRight size={14} /></Link>
      </footer>
    </main>
  );
}

function MatchCard() {
  return (
    <div className="hero-visual" aria-label="Example of an explainable job match">
      <div className="visual-glow" />
      <article className="match-card">
        <div className="match-top"><span className="company-monogram">KC</span><span className="match-quality"><span /> Good match</span></div>
        <p className="match-label">INVESTMENT ANALYST</p>
        <h2>Kestrel Capital</h2>
        <p className="match-location">Victoria Island, Lagos <span>·</span> Hybrid</p>
        <div className="match-score">
          <div className="score-circle"><strong>84</strong><span>%</span></div>
          <div><strong>Match estimate</strong><small>4 of 5 skills align</small></div>
        </div>
        <div className="match-skills"><span><Check size={13} /> Excel</span><span><Check size={13} /> Valuation</span><span className="match-gap">Bloomberg Terminal</span></div>
        <div className="match-card-foot"><ShieldCheck size={14} /> A guide, not a guarantee</div>
      </article>
      <div className="floating-note"><span><Check size={14} /></span><div><strong>Built around your choices</strong><small>Visibility stays in your hands</small></div></div>
    </div>
  );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return <article className="step-card"><div className="step-number">{number}<span> / 03</span></div><div className="step-rule" /><h3>{title}</h3><p>{text}</p></article>;
}

function AudienceCard({ title, heading, text, linkText, role }: { title: string; heading: ReactNode; text: string; linkText: string; role: "job_seeker" | "employer" }) {
  return <article className={`audience-card ${role}`}>
    <p className="eyebrow">{title}</p><h3>{heading}</h3><p>{text}</p>
    <Link to={`/auth?mode=signup&role=${role}`}>{linkText} <ArrowRight size={16} /></Link>
  </article>;
}

function AuthPage() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const [isSignUp, setIsSignUp] = useState(params.get("mode") === "signup");
  const [role, setRole] = useState<"job_seeker" | "employer">(params.get("role") === "employer" ? "employer" : "job_seeker");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) {
      setError("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your local .env file.");
      return;
    }

    setBusy(true);
    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              selected_role: role,
              company_name: role === "employer" ? companyName.trim() : null,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (data.session) navigate("/workspace");
        else setMessage("Account created. Check your email to confirm your address, then log in.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signInError) throw signInError;
        navigate("/workspace");
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    setError("");
    setMessage("");
    if (!supabase) {
      setError("Password reset requires Supabase configuration.");
      return;
    }
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (resetError) setError(resetError.message);
    else setMessage("If an account exists for that email, a password reset link is on its way.");
  }

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Brand inverse />
        <div className="auth-aside-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Better matches start here</p>
          <h1>{isSignUp ? "Make your next move a thoughtful one." : "Welcome back to a clearer way forward."}</h1>
          <p>Every match comes with a reason. Every decision stays yours.</p>
          <ul><li><Check size={16} /> Understand what fits</li><li><Check size={16} /> Keep your profile in your control</li><li><Check size={16} /> Make the final call yourself</li></ul>
        </div>
        <Link className="back-home" to="/">← Back to home</Link>
      </aside>
      <section className="auth-content">
        <form className="auth-card" onSubmit={(event) => void submit(event)}>
          <div className="auth-tabs" role="tablist" aria-label="Account action">
            <button type="button" className={!isSignUp ? "selected" : ""} onClick={() => { setIsSignUp(false); setError(""); setMessage(""); }}>Log in</button>
            <button type="button" className={isSignUp ? "selected" : ""} onClick={() => { setIsSignUp(true); setError(""); setMessage(""); }}>Create account</button>
          </div>
          {isSignUp && <div className="role-select"><span>I am</span><div>
            <button type="button" className={role === "job_seeker" ? "selected" : ""} onClick={() => setRole("job_seeker")}><strong>Looking for work</strong><small>I'm looking for my next role</small></button>
            <button type="button" className={role === "employer" ? "selected" : ""} onClick={() => setRole("employer")}><strong>Hiring</strong><small>I'm looking for great people</small></button>
          </div></div>}
          {isSignUp && <Field label={role === "employer" ? "Your name" : "Full name"} value={fullName} onChange={setFullName} autoComplete="name" required />}
          {isSignUp && role === "employer" && <Field label="Company name" value={companyName} onChange={setCompanyName} required />}
          <Field label="Email address" type="email" value={email} onChange={setEmail} autoComplete="email" required />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={8}
            required
            hint={isSignUp ? "Use at least 8 characters." : undefined}
            action={!isSignUp ? <button className="text-button" type="button" onClick={() => void resetPassword()}>Forgot password?</button> : undefined}
          />
          {!isSupabaseConfigured && <div className="setup-notice"><ShieldCheck size={16} /><span>Add the public Supabase URL and anon key to <code>.env</code> to enable account access. Never expose a service-role key.</span></div>}
          {error && <div className="form-message error" role="alert">{error}</div>}
          {message && <div className="form-message success" role="status">{message}</div>}
          <button className="button button-primary submit-button" type="submit" disabled={busy || !isSupabaseConfigured}>
            {busy ? "Please wait…" : isSignUp ? "Create your account" : "Log in"} <ArrowRight size={16} />
          </button>
          <p className="legal-copy">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p>
          <p className="auth-toggle">{isSignUp ? "Already have an account?" : "New to SmartRecruit?"} <button type="button" onClick={() => { setIsSignUp(!isSignUp); setError(""); setMessage(""); }}>{isSignUp ? "Log in" : "Create account"}</button></p>
        </form>
      </section>
    </main>
  );
}

function Field({ label, value, onChange, type = "text", autoComplete, required = false, minLength, hint, action }: { label: string; value: string; onChange: (value: string) => void; type?: string; autoComplete?: string; required?: boolean; minLength?: number; hint?: string; action?: ReactNode }) {
  return <label className="form-field"><span className="field-heading"><span>{label}</span>{action}</span><input type={type} value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} required={required} minLength={minLength} /><span className="field-hint">{hint ?? "\u00a0"}</span></label>;
}

function WorkspacePage({ role, email }: { role: AppRole | null; email: string }) {
  if (!role) {
    return <main className="workspace-message"><Brand /><h1>Your account role could not be loaded.</h1><p>Ask an administrator to verify your account, then try again.</p><SignOutButton /></main>;
  }
  return <main className="workspace-message"><Brand /><p className="eyebrow">Account ready</p><h1>Welcome to SmartRecruit.</h1><p>Signed in as <strong>{email}</strong> · {role === "job_seeker" ? "Job seeker" : role === "employer" ? "Employer" : "Administrator"}</p><p className="workspace-next">The recruitment workspace will be available here as the next implementation phase.</p><SignOutButton /></main>;
}

function SignOutButton() {
  const navigate = useNavigate();
  return <button className="button button-secondary" onClick={() => {
    if (!supabase) return;
    void supabase.auth.signOut().then(({ error }) => {
      if (error) console.error("Could not sign out.", error);
      else navigate("/");
    });
  }}>Sign out</button>;
}

function Loading() {
  return <main className="loading-screen"><div className="loading-dot" />Loading your account…</main>;
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link className={`brand ${inverse ? "inverse" : ""}`} to="/"><span className="brand-mark"><i /><i /></span><span>SmartRecruit</span></Link>;
}

export default App;
