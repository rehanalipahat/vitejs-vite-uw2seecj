import { useState, useEffect } from 'react';
import { supabase } from '../supabase';

function isValidEmail(email: string) {
  const value = email.trim();
  const parts = value.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local) return false;
  if (!domain.includes('.')) return false;
  const domainParts = domain.split('.');
  const tld = domainParts[domainParts.length - 1];
  if (!/^[a-z]{2,6}$/i.test(tld)) return false;
  const domainName = domainParts[domainParts.length - 2];
  if (!domainName || domainName.length < 2) return false;
  return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,6}$/.test(value);
}

type Mode = 'login' | 'signup' | 'forgot';

export default function Login() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Auto-dismiss messages
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(''), 5000);
    return () => clearTimeout(t);
  }, [error]);
  useEffect(() => {
    if (!success || redirecting) return;
    const t = setTimeout(() => setSuccess(''), 5000);
    return () => clearTimeout(t);
  }, [success, redirecting]);

  function reset() {
    setEmail('');
    setPassword('');
    setError('');
    setSuccess('');
    setSubmitted(false);
    setShowPassword(false);
  }

  function switchMode(m: Mode) {
    reset();
    setMode(m);
  }

  async function handleSubmit() {
    if (loading || redirecting) return;
    setSubmitted(true);
    setError('');
    setSuccess('');

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('Please enter your email address to continue.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError(
        'That email doesn’t look right. Try a format like name@example.com.'
      );
      return;
    }
    if (mode !== 'forgot' && !password) {
      setError('Please enter your password.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Your password is a little short — use at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setError(
            'We couldn’t sign you in. Double-check your email and password, then try again.'
          );
        } else {
          // Session is set — App.tsx will redirect. Hold a friendly state.
          setRedirecting(true);
          setSuccess('Signed in — taking you to your dashboard…');
        }
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
        });
        if (error) {
          const msg = error.message?.toLowerCase() || '';
          if (msg.includes('already') || msg.includes('registered')) {
            setError(
              'An account with this email already exists. Try signing in instead.'
            );
          } else {
            setError(error.message);
          }
        } else if (data.session) {
          // Logged in immediately (email confirmation off) — App.tsx redirects.
          setRedirecting(true);
          setSuccess('Account created — welcome aboard! Taking you in…');
        } else {
          // Email confirmation is on — no session yet.
          setSuccess(
            'Account created! Check your inbox to confirm your email, then sign in.'
          );
          reset();
        }
      } else if (mode === 'forgot') {
        // Probe whether an account exists before sending a reset email.
        const { error: checkError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password: '___check___only___xyz___123',
        });
        const msg = checkError?.message?.toLowerCase() || '';
        const accountExists =
          msg.includes('invalid login credentials') ||
          msg.includes('invalid password') ||
          msg.includes('email not confirmed');

        if (!accountExists) {
          setError(
            'We couldn’t find an account with that email. Try signing up first.'
          );
          setLoading(false);
          return;
        }

        const currentOrigin = window.location.origin;
        const { error } = await supabase.auth.resetPasswordForEmail(
          trimmedEmail,
          {
            redirectTo: `${currentOrigin}/reset-password`,
          }
        );
        if (error) setError(error.message);
        else
          setSuccess(
            'Reset link sent! Check your inbox (and spam) for instructions.'
          );
      }
    } catch {
      setError(
        'Something went wrong on our end. Please try again in a moment.'
      );
    }

    if (mode !== 'login' && mode !== 'signup') setLoading(false);
    else if (!redirecting) setLoading(false);
    // when redirecting, we intentionally leave loading state engaged
    setLoading((prev) => (redirecting ? prev : false));
  }

  const busy = loading || redirecting;

  const emailBorder =
    submitted && (!email.trim() || !isValidEmail(email))
      ? '#ef4444'
      : emailFocused
      ? '#00b8d9'
      : email.trim() && isValidEmail(email)
      ? '#10b981'
      : '#e2e8f0';

  const passBorder =
    submitted && !password
      ? '#ef4444'
      : passFocused
      ? '#00b8d9'
      : password && password.length >= (mode === 'signup' ? 8 : 1)
      ? '#10b981'
      : '#e2e8f0';

  const title =
    mode === 'login'
      ? 'Welcome back'
      : mode === 'signup'
      ? 'Create your account'
      : 'Reset your password';

  const subtitle =
    mode === 'login'
      ? 'Sign in to continue to your dashboard.'
      : mode === 'signup'
      ? 'Start generating test cases in minutes.'
      : 'We’ll email you a secure link to set a new password.';

  const btnLabel =
    mode === 'login'
      ? 'Login'
      : mode === 'signup'
      ? 'Create Account'
      : 'Send Reset Link';

  const inputBase = {
    width: '100%',
    background: '#f8fafc',
    borderRadius: '10px',
    padding: '0.9rem 1rem',
    color: '#1a1a2e',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background:
          'linear-gradient(135deg, #00b8d9 0%, #0077a8 45%, #004d73 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily:
          "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        padding: '1.5rem',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      <style>{`
        @keyframes tp-spin { to { transform: rotate(360deg); } }
        @keyframes tp-fade { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
        .tp-msg { animation: tp-fade 0.25s ease; }
        .tp-card { animation: tp-fade 0.35s ease; }
        .tp-input::placeholder { color: #94a3b8; }
        .tp-link { transition: color 0.15s; }
        .tp-link:hover { color: #005580; }
        .tp-btn:hover:not(:disabled) { box-shadow: 0 6px 22px rgba(0,184,217,0.45); transform: translateY(-1px); }
        .tp-btn:active:not(:disabled) { transform: translateY(0); }
      `}</style>

      <div
        className="tp-card"
        style={{
          background: '#ffffff',
          borderRadius: '22px',
          width: '100%',
          maxWidth: '440px',
          overflow: 'hidden',
          boxShadow: '0 30px 90px rgba(0,40,70,0.45)',
        }}
      >
        {/* ── TOP DARK BANNER ── */}
        <div
          style={{
            background: 'linear-gradient(135deg, #060912 0%, #0a1628 100%)',
            padding: '2.75rem 2rem 2.25rem',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%,-50%)',
              width: '320px',
              height: '160px',
              background:
                'radial-gradient(ellipse, rgba(0,229,255,0.16) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              width: '14px',
              height: '14px',
              background: '#00e5ff',
              borderRadius: '50%',
              margin: '0 auto 0.85rem',
              boxShadow: '0 0 20px #00e5ff, 0 0 44px rgba(0,229,255,0.45)',
              position: 'relative',
              zIndex: 1,
            }}
          />
          <h1
            style={{
              color: '#ffffff',
              fontSize: '2.1rem',
              fontWeight: 800,
              margin: '0 0 0.35rem',
              letterSpacing: '-0.02em',
              position: 'relative',
              zIndex: 1,
            }}
          >
            TestPilot
          </h1>
          <p
            style={{
              color: '#00e5ff',
              fontSize: '0.95rem',
              margin: 0,
              fontWeight: 500,
              letterSpacing: '0.01em',
              position: 'relative',
              zIndex: 1,
            }}
          >
            A QA's best friend
          </p>
        </div>

        {/* ── FORM AREA ── */}
        <div style={{ padding: '2.25rem 2rem 2rem' }}>
          <h2
            style={{
              color: '#0f172a',
              fontSize: '1.35rem',
              fontWeight: 700,
              margin: '0 0 0.35rem',
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </h2>
          <p
            style={{
              color: '#64748b',
              fontSize: '0.9rem',
              margin: '0 0 1.6rem',
              lineHeight: 1.4,
            }}
          >
            {subtitle}
          </p>

          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            {/* Email */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#475569',
                  marginBottom: '0.4rem',
                }}
              >
                Email address
              </label>
              <input
                className="tp-input"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                disabled={busy}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitted(false);
                }}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                style={{
                  ...inputBase,
                  border: `1.5px solid ${emailBorder}`,
                  boxShadow: emailFocused
                    ? '0 0 0 3px rgba(0,184,217,0.14)'
                    : 'none',
                }}
              />
            </div>

            {/* Password (hidden on forgot) */}
            {mode !== 'forgot' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#475569',
                    marginBottom: '0.4rem',
                  }}
                >
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="tp-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'signup' ? 'new-password' : 'current-password'
                    }
                    placeholder={
                      mode === 'signup'
                        ? 'At least 8 characters'
                        : 'Your password'
                    }
                    value={password}
                    disabled={busy}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setSubmitted(false);
                    }}
                    onFocus={() => setPassFocused(true)}
                    onBlur={() => setPassFocused(false)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                    style={{
                      ...inputBase,
                      paddingRight: '3.25rem',
                      border: `1.5px solid ${passBorder}`,
                      boxShadow: passFocused
                        ? '0 0 0 3px rgba(0,184,217,0.14)'
                        : 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={busy}
                    tabIndex={-1}
                    style={{
                      position: 'absolute',
                      right: '0.5rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: '#64748b',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: busy ? 'default' : 'pointer',
                      padding: '0.4rem 0.6rem',
                      borderRadius: '6px',
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="tp-msg"
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '10px',
                  padding: '0.8rem 1rem',
                }}
              >
                <span
                  style={{ color: '#dc2626', fontWeight: 700, lineHeight: 1.3 }}
                >
                  !
                </span>
                <p
                  style={{
                    color: '#b91c1c',
                    fontSize: '0.86rem',
                    margin: 0,
                    lineHeight: 1.4,
                  }}
                >
                  {error}
                </p>
              </div>
            )}

            {/* Success */}
            {success && (
              <div
                className="tp-msg"
                role="status"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.6rem',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '10px',
                  padding: '0.8rem 1rem',
                }}
              >
                <span
                  style={{ color: '#16a34a', fontWeight: 700, lineHeight: 1.3 }}
                >
                  ✓
                </span>
                <p
                  style={{
                    color: '#15803d',
                    fontSize: '0.86rem',
                    margin: 0,
                    lineHeight: 1.4,
                  }}
                >
                  {success}
                </p>
              </div>
            )}

            {/* Submit */}
            <button
              className="tp-btn"
              onClick={handleSubmit}
              disabled={busy}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                background: 'linear-gradient(135deg, #00b8d9, #0077a8)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                padding: '1rem',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: busy ? 'not-allowed' : 'pointer',
                opacity: busy ? 0.85 : 1,
                boxShadow: '0 4px 16px rgba(0,184,217,0.35)',
                transition: 'all 0.2s',
                marginTop: '0.25rem',
              }}
            >
              {busy && (
                <span
                  style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid rgba(255,255,255,0.4)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'tp-spin 0.6s linear infinite',
                    display: 'inline-block',
                  }}
                />
              )}
              {redirecting ? 'Entering…' : loading ? 'Please wait…' : btnLabel}
            </button>

            {/* Bottom links */}
            <div
              style={{
                display: 'flex',
                justifyContent: mode === 'login' ? 'space-between' : 'center',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginTop: '0.5rem',
              }}
            >
              {mode === 'login' && (
                <>
                  <span
                    className="tp-link"
                    onClick={() => !busy && switchMode('forgot')}
                    style={{
                      color: '#0077a8',
                      fontSize: '0.85rem',
                      cursor: busy ? 'default' : 'pointer',
                    }}
                  >
                    Forgot password?
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                    No account?{' '}
                    <span
                      className="tp-link"
                      onClick={() => !busy && switchMode('signup')}
                      style={{
                        color: '#0077a8',
                        cursor: busy ? 'default' : 'pointer',
                        fontWeight: 600,
                      }}
                    >
                      Sign up
                    </span>
                  </span>
                </>
              )}
              {mode === 'signup' && (
                <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
                  Already have an account?{' '}
                  <span
                    className="tp-link"
                    onClick={() => !busy && switchMode('login')}
                    style={{
                      color: '#0077a8',
                      cursor: busy ? 'default' : 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Sign in
                  </span>
                </span>
              )}
              {mode === 'forgot' && (
                <span
                  className="tp-link"
                  onClick={() => !busy && switchMode('login')}
                  style={{
                    color: '#0077a8',
                    fontSize: '0.85rem',
                    cursor: busy ? 'default' : 'pointer',
                  }}
                >
                  ← Back to login
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
