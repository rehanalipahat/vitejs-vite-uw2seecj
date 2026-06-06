import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passFocused, setPassFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const [validSession, setValidSession] = useState(false);

  useEffect(() => {
    // Check if we have a valid reset session from the URL token
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setValidSession(true);
      else
        setError(
          'This reset link is invalid or has expired. Please request a new one.'
        );
    });
  }, []);

  async function handleReset() {
    setError('');
    setSuccess('');
    if (!password) {
      setError('Please enter a new password.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(error.message);
    } else {
      setSuccess('Password updated successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2500);
    }
    setLoading(false);
  }

  const passBorder = passFocused
    ? '#00b8d9'
    : password.length >= 8
    ? '#10b981'
    : '#e2e8f0';
  const confBorder = confirmFocused
    ? '#00b8d9'
    : confirm && confirm === password
    ? '#10b981'
    : confirm
    ? '#ef4444'
    : '#e2e8f0';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background:
          'linear-gradient(135deg, #00b8d9 0%, #0077a8 40%, #005580 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Segoe UI', sans-serif",
        padding: '1rem',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '440px',
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        }}
      >
        {/* TOP BANNER */}
        <div
          style={{
            background: 'linear-gradient(135deg, #060912 0%, #0a1628 100%)',
            padding: '2.5rem 2rem 2rem',
            textAlign: 'center',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: '14px',
              height: '14px',
              background: '#00e5ff',
              borderRadius: '50%',
              margin: '0 auto 0.75rem',
              boxShadow: '0 0 20px #00e5ff, 0 0 40px rgba(0,229,255,0.4)',
            }}
          />
          <h1
            style={{
              color: '#ffffff',
              fontSize: '2rem',
              fontWeight: 800,
              margin: '0 0 0.3rem',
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
            }}
          >
            A QA's best friend
          </p>
        </div>

        {/* FORM */}
        <div style={{ padding: '2rem' }}>
          <h2
            style={{
              color: '#1a1a2e',
              fontSize: '1.15rem',
              fontWeight: 700,
              margin: '0 0 1.5rem',
              textAlign: 'left',
            }}
          >
            Set New Password
          </h2>

          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            {validSession && (
              <>
                <input
                  type="password"
                  placeholder="New password (min. 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                  style={{
                    width: '100%',
                    background: '#f8fafc',
                    border: `1.5px solid ${passBorder}`,
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    color: '#1a1a2e',
                    fontSize: '0.95rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                  }}
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  onFocus={() => setConfirmFocused(true)}
                  onBlur={() => setConfirmFocused(false)}
                  onKeyDown={(e) => e.key === 'Enter' && handleReset()}
                  style={{
                    width: '100%',
                    background: '#f8fafc',
                    border: `1.5px solid ${confBorder}`,
                    borderRadius: '10px',
                    padding: '0.85rem 1rem',
                    color: '#1a1a2e',
                    fontSize: '0.95rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'all 0.2s',
                  }}
                />
              </>
            )}

            {error && (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                }}
              >
                <p style={{ color: '#dc2626', fontSize: '0.85rem', margin: 0 }}>
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                }}
              >
                <p style={{ color: '#16a34a', fontSize: '0.85rem', margin: 0 }}>
                  {success}
                </p>
              </div>
            )}

            {validSession && (
              <button
                onClick={handleReset}
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #00b8d9, #0077a8)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '1rem',
                  fontWeight: 700,
                  fontSize: '1rem',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  boxShadow: '0 4px 16px rgba(0,184,217,0.35)',
                }}
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            )}

            <span
              onClick={() => navigate('/login')}
              style={{
                color: '#0077a8',
                fontSize: '0.85rem',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              ← Back to Login
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
