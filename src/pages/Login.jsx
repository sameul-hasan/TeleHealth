import React, {useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';

const roleToPath = (role) => {
  if (role === 'doctor') return '/doctor';
  if (role === 'admin') return '/admin';
  return '/patient';
};

const getReadableAuthError = (error) => {
  const code = error?.code || '';

  if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
  if (code === 'auth/invalid-credential') return 'Incorrect email or password.';
  if (code === 'auth/user-not-found') return 'No account found for this email.';
  if (code === 'auth/wrong-password') return 'Incorrect email or password.';
  if (code === 'auth/email-already-in-use') return 'That email is already registered. Please sign in.';
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters.';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/password auth is disabled in Firebase. Enable Authentication > Sign-in method > Email/Password.';
  }
  if (code === 'auth/configuration-not-found') {
    return 'Firebase Auth is not initialized for this project. In Firebase Console open Authentication, click Get started, then enable Email/Password.';
  }
  if (code === 'auth/too-many-requests') return 'Too many attempts. Please wait and try again.';

  return 'Authentication failed. Please try again.';
};

const Login = () => {
  const {login, signup, loading} = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState(initialMode);

  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  const [name, setName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isBusy = loading || submitting;
  const inputClassName =
    'w-full rounded-xl border border-outline-variant/45 bg-surface-container-lowest/85 px-11 py-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition focus:border-primary/55 focus:outline-none focus:ring-4 focus:ring-primary/10';

  React.useEffect(() => {
    const nextMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
    setMode(nextMode);
  }, [searchParams]);

  const handleSignIn = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!signInEmail.trim() || !signInPassword.trim()) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const role = await login(signInEmail, signInPassword);
      navigate(roleToPath(role));
    } catch (error) {
      setErrorMessage(getReadableAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    if (!registerEmail.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    if (registerPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    if (registerPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const role = await signup({
        name,
        email: registerEmail,
        password: registerPassword,
      });
      navigate(roleToPath(role));
    } catch (error) {
      setErrorMessage(getReadableAuthError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-6 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 -z-30 auth-grid-overlay"></div>
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            'radial-gradient(circle at 14% 12%, rgba(20,97,164,0.16), transparent 34%), radial-gradient(circle at 84% 78%, rgba(0,107,95,0.18), transparent 40%), linear-gradient(125deg, #f4f8ff 0%, #ffffff 46%, #eef9f5 100%)',
        }}
      ></div>
      <div className="auth-float-slow pointer-events-none absolute -left-10 top-8 h-52 w-52 rounded-full bg-primary-container/35 blur-3xl"></div>
      <div className="auth-float-fast pointer-events-none absolute right-[6%] top-[18%] h-64 w-64 rounded-full bg-secondary-container/35 blur-3xl"></div>
      <div className="auth-float-slow pointer-events-none absolute bottom-[-12%] left-[28%] h-80 w-80 rounded-full bg-surface-container-highest/95 blur-3xl"></div>

      <main className="auth-reveal mx-auto grid w-full max-w-[1280px] overflow-hidden rounded-[32px] border border-white/55 bg-white/74 shadow-[0_46px_95px_-30px_rgba(0,61,109,0.42)] backdrop-blur-xl lg:grid-cols-[1.06fr_0.94fr]">
        <section className="relative hidden min-h-[710px] overflow-hidden lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[linear-gradient(150deg,#eaf4ff_0%,#f7fdff_48%,#e4f6ef_100%)]"></div>
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1666214276625-48a3e344f1c1?q=80&w=1992&auto=format&fit=crop')] bg-cover bg-center opacity-[0.12]"></div>
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(255,255,255,0.35),rgba(255,255,255,0.08))]"></div>
          <div className="absolute right-[-90px] top-[-70px] h-[260px] w-[260px] rounded-full bg-primary-container/45 blur-3xl"></div>
          <div className="absolute bottom-[-110px] left-[-70px] h-[260px] w-[260px] rounded-full bg-secondary-container/40 blur-3xl"></div>

          <div className="relative z-10 p-12">
            <div className="mb-9 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary shadow-[0_10px_24px_-8px_rgba(0,73,129,0.5)]">
                <span className="material-symbols-outlined">health_and_safety</span>
              </div>
              <div>
                <p className="font-headline text-2xl font-extrabold text-primary leading-tight">TeleHealth</p>
                <p className="font-label text-[11px] uppercase tracking-[0.19em] text-on-surface-variant">Bangladesh Care Network</p>
              </div>
            </div>

            <h1 className="mb-5 font-headline text-[3.45rem] font-black leading-[1.03] text-on-surface">
              Beautiful care
              <br />
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">journeys begin</span>
              <br />
              with secure access.
            </h1>

            <p className="max-w-lg font-body text-base leading-relaxed text-on-surface-variant">
              From district follow-up visits to Dhaka specialist consultations, one workspace keeps patients, doctors, and admins coordinated with confidence.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                {label: 'District Reach', value: '64'},
                {label: 'Avg. Wait Drop', value: '62%'},
                {label: 'Monthly Sessions', value: '12K+'},
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-outline-variant/35 bg-white/75 px-3 py-4">
                  <p className="font-headline text-2xl font-extrabold text-primary">{item.value}</p>
                  <p className="mt-1 text-[11px] font-label uppercase tracking-wider text-on-surface-variant">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 rounded-2xl border border-outline-variant/30 bg-white/72 p-4 backdrop-blur">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                <span className="material-symbols-outlined text-[16px]">payments</span>
                Local Payment Ready
              </div>
              <p className="text-sm text-on-surface-variant">
                Built for Bangladesh healthcare operations with role-safe workflow support and local billing integrations.
              </p>
            </div>
          </div>

          <div className="relative z-10 border-t border-outline-variant/25 bg-white/55 p-6 backdrop-blur">
            <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/30 bg-surface-container-lowest/85 p-4">
              <span className="material-symbols-outlined mt-0.5 text-secondary">verified_user</span>
              <div>
                <p className="text-sm font-bold text-on-surface">Clinical-grade account security</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Encrypted sign-in, audited access, and role-based controls for patient, doctor, and admin workflows.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="relative p-5 sm:p-8 lg:p-10">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary-container/20 blur-3xl"></div>
          <div className="absolute bottom-0 left-10 h-40 w-40 rounded-full bg-secondary-container/20 blur-3xl"></div>

          <div className="relative z-10 mx-auto w-full max-w-[500px] rounded-[26px] border border-white/70 bg-white/78 p-5 shadow-[0_30px_70px_-36px_rgba(0,73,129,0.55)] backdrop-blur sm:p-7 lg:p-8">
            <div className="mb-7 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <span className="material-symbols-outlined text-[20px]">health_and_safety</span>
              </div>
              <div>
                <p className="font-headline text-xl font-extrabold text-primary leading-tight">TeleHealth</p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">Bangladesh Care</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-secondary/25 bg-secondary-container/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">
                <span className="material-symbols-outlined text-[14px]">shield_lock</span>
                Secure Portal Access
              </p>
              <h2 className="font-headline text-4xl font-black text-on-surface sm:text-[2.6rem]">Welcome back</h2>
              <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                Continue with your email credentials to access appointments, records, and care collaboration tools.
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-2xl border border-outline-variant/35 bg-surface-container-low p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage('');
                }}
                className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${
                  mode === 'signin'
                    ? 'bg-surface-container-lowest text-primary shadow-[0_10px_26px_-18px_rgba(0,73,129,0.55)]'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage('');
                }}
                className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${
                  mode === 'signup'
                    ? 'bg-surface-container-lowest text-primary shadow-[0_10px_26px_-18px_rgba(0,73,129,0.55)]'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Create Account
              </button>
            </div>

            {errorMessage && (
              <div className="mb-5 rounded-xl border border-error/25 bg-error-container/75 px-4 py-3 text-sm text-on-error-container">
                {errorMessage}
              </div>
            )}

            {mode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Email</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">mail</span>
                    <input
                      type="email"
                      value={signInEmail}
                      onChange={(event) => setSignInEmail(event.target.value)}
                      autoComplete="email"
                      className={inputClassName}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Password</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">lock</span>
                    <input
                      type={showSignInPassword ? 'text' : 'password'}
                      value={signInPassword}
                      onChange={(event) => setSignInPassword(event.target.value)}
                      autoComplete="current-password"
                      className={`${inputClassName} pr-12`}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignInPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                      aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showSignInPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1">
                  <span className="text-xs text-on-surface-variant">Protected by Firebase Auth</span>
                  <button type="button" className="text-xs font-semibold text-primary transition hover:text-secondary">
                    Need help?
                  </button>
                </div>

                <button
                  disabled={isBusy}
                  className="group relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-3.5 text-base font-bold text-white shadow-[0_20px_34px_-20px_rgba(0,73,129,0.8)] transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-55"
                  type="submit"
                >
                  <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_22%,rgba(255,255,255,0.35)_45%,transparent_68%)] transition-transform duration-700 group-hover:translate-x-full"></span>
                  <span className="relative">{isBusy ? 'Signing in...' : 'Sign In Securely'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Full Name</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">person</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      className={inputClassName}
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Email</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">mail</span>
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(event) => setRegisterEmail(event.target.value)}
                      autoComplete="email"
                      className={inputClassName}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Password</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">lock</span>
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      value={registerPassword}
                      onChange={(event) => setRegisterPassword(event.target.value)}
                      autoComplete="new-password"
                      className={`${inputClassName} pr-12`}
                      placeholder="At least 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                      aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showRegisterPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-on-surface-variant">Confirm Password</label>
                  <div className="relative">
                    <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline">verified_user</span>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      autoComplete="new-password"
                      className={`${inputClassName} pr-12`}
                      placeholder="Repeat your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showConfirmPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-outline-variant/30 bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                  New accounts start as <span className="font-bold text-on-surface">Patient</span>. Doctor and admin access is assigned by approved administrators.
                </div>

                <button
                  disabled={isBusy}
                  className="group relative mt-2 w-full overflow-hidden rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-3.5 text-base font-bold text-white shadow-[0_20px_34px_-20px_rgba(0,73,129,0.8)] transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-55"
                  type="submit"
                >
                  <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_22%,rgba(255,255,255,0.35)_45%,transparent_68%)] transition-transform duration-700 group-hover:translate-x-full"></span>
                  <span className="relative">{isBusy ? 'Creating account...' : 'Create Account'}</span>
                </button>
              </form>
            )}

            <div className="mt-6 grid grid-cols-1 gap-2 rounded-xl border border-outline-variant/25 bg-surface-container-low/75 px-4 py-3 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-secondary">encrypted</span>
                End-to-end encrypted session
              </div>
              <div className="flex items-center gap-2 text-xs text-on-surface-variant sm:justify-end">
                <span className="material-symbols-outlined text-[16px] text-primary">policy</span>
                Role-based access control
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Login;
