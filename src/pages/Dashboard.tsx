import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!active) return;
      setUser(user);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate('/login');
  }

  // ── Branded loader ──
  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#060912',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.25rem',
          fontFamily: 'sans-serif',
        }}
      >
        <style>{`@keyframes tp-spin { to { transform: rotate(360deg); } }
          @keyframes tp-pulse { 0%,100% { opacity: 1; box-shadow: 0 0 16px #00e5ff; } 50% { opacity: 0.5; box-shadow: 0 0 6px #00e5ff; } }`}</style>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            style={{
              width: '12px',
              height: '12px',
              background: '#00e5ff',
              borderRadius: '50%',
              animation: 'tp-pulse 1.2s ease-in-out infinite',
            }}
          />
          <span
            style={{ color: '#f0f4ff', fontWeight: 800, fontSize: '1.3rem' }}
          >
            TestPilot
          </span>
        </div>
        <div
          style={{
            width: '28px',
            height: '28px',
            border: '3px solid rgba(0,229,255,0.18)',
            borderTopColor: '#00e5ff',
            borderRadius: '50%',
            animation: 'tp-spin 0.7s linear infinite',
          }}
        />
        <p style={{ color: '#8892a4', fontSize: '0.9rem', margin: 0 }}>
          Loading your dashboard…
        </p>
      </div>
    );
  }

  const emailName = (user?.email || '').split('@')[0] || 'there';
  const initial = (user?.email || '?').charAt(0).toUpperCase();

  const cardBase = {
    position: 'relative' as const,
    borderRadius: '18px',
    padding: '1.75rem',
    background: 'linear-gradient(160deg, #0e1424 0%, #0b101d 100%)',
    transition:
      'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(1200px 600px at 80% -10%, rgba(0,229,255,0.06), transparent 60%), #060912',
        fontFamily:
          "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <style>{`
        @keyframes tp-fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .tp-card { animation: tp-fade 0.4s ease both; }
        .tp-card:nth-child(2) { animation-delay: 0.06s; }
        .tp-card:nth-child(3) { animation-delay: 0.12s; }
        .tp-card.active:hover { transform: translateY(-5px); box-shadow: 0 18px 40px rgba(0,0,0,0.45); }
        .tp-card.gen:hover { border-color: rgba(0,229,255,0.5) !important; }
        .tp-card.bug:hover { border-color: rgba(124,58,237,0.5) !important; }
        .tp-arrow { transition: transform 0.2s ease; }
        .tp-card.active:hover .tp-arrow { transform: translateX(4px); }
        .tp-signout:hover { color: #f0f4ff !important; border-color: rgba(255,255,255,0.25) !important; }
      `}</style>

      {/* Navbar */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 2rem',
          background: 'rgba(13,18,32,0.85)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div
            style={{
              width: '11px',
              height: '11px',
              background: '#00e5ff',
              borderRadius: '50%',
              boxShadow: '0 0 14px #00e5ff',
            }}
          />
          <span
            style={{
              color: '#f0f4ff',
              fontWeight: 800,
              fontSize: '1.2rem',
              letterSpacing: '-0.01em',
            }}
          >
            TestPilot
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div
            title={user?.email}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00e5ff, #0077a8)',
              color: '#06121a',
              fontWeight: 800,
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 0 1px rgba(0,229,255,0.3)',
            }}
          >
            {initial}
          </div>
          <button
            className="tp-signout"
            onClick={handleSignOut}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#8892a4',
              padding: '0.45rem 1rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              transition: 'all 0.2s',
            }}
          >
            Sign out
          </button>
        </div>
      </nav>

      {/* Content */}
      <div
        style={{
          padding: '3.5rem 2rem 4rem',
          maxWidth: '1080px',
          margin: '0 auto',
        }}
      >
        {/* Welcome */}
        <div style={{ marginBottom: '3rem' }}>
          <p
            style={{
              color: '#00e5ff',
              fontSize: '0.85rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              margin: '0 0 0.5rem',
            }}
          >
            Dashboard
          </p>
          <h1
            style={{
              color: '#f0f4ff',
              fontSize: '2rem',
              fontWeight: 800,
              margin: '0 0 0.4rem',
              letterSpacing: '-0.02em',
            }}
          >
            Welcome back, {emailName} 👋
          </h1>
          <p style={{ color: '#8892a4', margin: 0, fontSize: '0.95rem' }}>
            Pick a tool below to get started.
          </p>
        </div>

        {/* Section label */}
        <p
          style={{
            color: '#5b6678',
            fontSize: '0.78rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            margin: '0 0 1.1rem',
          }}
        >
          Your tools
        </p>

        {/* Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {/* AI Test Case Generator */}
          <div
            className="tp-card active gen"
            onClick={() => navigate('/generator')}
            style={{
              ...cardBase,
              border: '1px solid rgba(0,229,255,0.22)',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                background: 'rgba(0,229,255,0.1)',
                border: '1px solid rgba(0,229,255,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '1.25rem',
              }}
            >
              ⚡
            </div>
            <h3
              style={{
                color: '#f0f4ff',
                fontWeight: 700,
                fontSize: '1.1rem',
                margin: '0 0 0.5rem',
              }}
            >
              AI Test Case Generator
            </h3>
            <p
              style={{
                color: '#8892a4',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              Paste a feature description and get structured test cases
              instantly.
            </p>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                marginTop: '1.5rem',
                color: '#00e5ff',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Open <span className="tp-arrow">→</span>
            </span>
          </div>

          {/* Bug Report Generator */}
          <div
            className="tp-card active bug"
            onClick={() => navigate('/bug-report')}
            style={{
              ...cardBase,
              border: '1px solid rgba(124,58,237,0.22)',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                background: 'rgba(124,58,237,0.1)',
                border: '1px solid rgba(124,58,237,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '1.25rem',
              }}
            >
              🐛
            </div>
            <h3
              style={{
                color: '#f0f4ff',
                fontWeight: 700,
                fontSize: '1.1rem',
                margin: '0 0 0.5rem',
              }}
            >
              Bug Report Generator
            </h3>
            <p
              style={{
                color: '#8892a4',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              Turn messy notes into clean, developer-ready bug reports.
            </p>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                marginTop: '1.5rem',
                color: '#a78bfa',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Open <span className="tp-arrow">→</span>
            </span>
          </div>

          {/* Coming Soon */}
          <div
            className="tp-card"
            style={{
              ...cardBase,
              border: '1px dashed rgba(255,255,255,0.12)',
              background: 'rgba(255,255,255,0.015)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(255,255,255,0.06)',
                color: '#8892a4',
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                padding: '0.25rem 0.6rem',
                borderRadius: '999px',
              }}
            >
              Soon
            </div>
            <div
              style={{
                width: '52px',
                height: '52px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '1.25rem',
                opacity: 0.7,
              }}
            >
              📋
            </div>
            <h3
              style={{
                color: '#c7cedb',
                fontWeight: 700,
                fontSize: '1.1rem',
                margin: '0 0 0.5rem',
              }}
            >
              Test Plan Builder
            </h3>
            <p
              style={{
                color: '#6b7588',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              Create and manage full test plans per sprint or release.
            </p>
            <span
              style={{
                display: 'inline-block',
                marginTop: '1.5rem',
                color: '#5b6678',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Coming soon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
