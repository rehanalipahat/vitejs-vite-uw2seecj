import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface BugReport {
  title: string;
  severity: string;
  priority: string;
  environment: string;
  steps: string[];
  expected: string;
  actual: string;
  notes: string;
}

export default function BugReport() {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<BugReport | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function generateReport() {
    if (!description.trim()) {
      setError('Please describe the bug first.');
      return;
    }
    setLoading(true);
    setError('');
    setReport(null);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `You are a senior QA engineer. Generate a structured bug report from this description.

Description: ${description}

Respond ONLY with a valid JSON object, no markdown, no explanation. Format:
{
  "title": "Short clear bug title",
  "severity": "Critical / High / Medium / Low",
  "priority": "P1 / P2 / P3 / P4",
  "environment": "Web / Mobile / API / All platforms",
  "steps": ["Step 1", "Step 2", "Step 3"],
  "expected": "What should happen",
  "actual": "What actually happens",
  "notes": "Any additional notes or suggestions"
}`,
            },
          ],
        }),
      });

      const data = await response.json();
      const text = data.content[0].text;
      const parsed = JSON.parse(text);
      setReport(parsed);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  }

  function copyReport() {
    if (!report) return;
    const text = `BUG REPORT
═══════════════════════════
Title: ${report.title}
Severity: ${report.severity}
Priority: ${report.priority}
Environment: ${report.environment}

STEPS TO REPRODUCE:
${report.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

EXPECTED RESULT:
${report.expected}

ACTUAL RESULT:
${report.actual}

NOTES:
${report.notes}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const severityColor = (s: string) =>
    s === 'Critical'
      ? '#ef4444'
      : s === 'High'
      ? '#f59e0b'
      : s === 'Medium'
      ? '#00e5ff'
      : '#10b981';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#060912',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Navbar */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 2rem',
          background: '#0d1220',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: '10px',
              height: '10px',
              background: '#00e5ff',
              borderRadius: '50%',
              boxShadow: '0 0 12px #00e5ff',
            }}
          />
          <span
            style={{ color: '#f0f4ff', fontWeight: 800, fontSize: '1.2rem' }}
          >
            TestPilot
          </span>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#8892a4',
            padding: '0.4rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.85rem',
          }}
        >
          ← Dashboard
        </button>
      </nav>

      {/* Content */}
      <div
        style={{ padding: '3rem 2rem', maxWidth: '800px', margin: '0 auto' }}
      >
        <h1
          style={{
            color: '#f0f4ff',
            fontSize: '1.8rem',
            fontWeight: 800,
            marginBottom: '0.5rem',
          }}
        >
          🐛 Bug Report Generator
        </h1>
        <p style={{ color: '#8892a4', marginBottom: '2rem' }}>
          Describe what went wrong and get a clean professional bug report
          instantly.
        </p>

        {/* Input */}
        <textarea
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError('');
          }}
          placeholder="Example: When user clicks the login button with correct credentials, instead of redirecting to dashboard it shows a blank white screen..."
          rows={5}
          style={{
            width: '100%',
            background: '#0d1220',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '12px',
            padding: '1rem',
            color: '#f0f4ff',
            fontSize: '0.95rem',
            outline: 'none',
            resize: 'vertical',
            fontFamily: 'sans-serif',
            lineHeight: 1.6,
            boxSizing: 'border-box',
          }}
        />

        {error && (
          <p
            style={{
              color: '#ef4444',
              fontSize: '0.85rem',
              marginTop: '0.5rem',
            }}
          >
            {error}
          </p>
        )}

        {/* Generate Button */}
        <button
          onClick={generateReport}
          disabled={loading}
          style={{
            background: '#7c3aed',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            padding: '0.9rem 2rem',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            marginTop: '1rem',
          }}
        >
          {loading ? '⏳ Generating...' : '🐛 Generate Bug Report'}
        </button>

        {/* Result */}
        {report && (
          <div
            style={{
              marginTop: '2.5rem',
              background: '#0d1220',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '16px',
              padding: '2rem',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1.5rem',
              }}
            >
              <h2
                style={{
                  color: '#f0f4ff',
                  fontWeight: 700,
                  fontSize: '1.1rem',
                  maxWidth: '70%',
                }}
              >
                {report.title}
              </h2>
              <button
                onClick={copyReport}
                style={{
                  background: copied ? '#10b981' : 'transparent',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: copied ? '#fff' : '#8892a4',
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                {copied ? '✓ Copied!' : 'Copy Report'}
              </button>
            </div>

            {/* Badges */}
            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  background: `${severityColor(report.severity)}20`,
                  color: severityColor(report.severity),
                  padding: '0.3rem 0.8rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                🔴 {report.severity}
              </span>
              <span
                style={{
                  background: 'rgba(124,58,237,0.1)',
                  color: '#a78bfa',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {report.priority}
              </span>
              <span
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: '#8892a4',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                🌐 {report.environment}
              </span>
            </div>

            {/* Steps */}
            <div style={{ marginBottom: '1.2rem' }}>
              <p
                style={{
                  color: '#8892a4',
                  fontSize: '0.8rem',
                  marginBottom: '0.5rem',
                }}
              >
                STEPS TO REPRODUCE
              </p>
              {report.steps.map((step, i) => (
                <p
                  key={i}
                  style={{
                    color: '#f0f4ff',
                    fontSize: '0.9rem',
                    margin: '0.25rem 0',
                  }}
                >
                  {i + 1}. {step}
                </p>
              ))}
            </div>

            {/* Expected vs Actual */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
                marginBottom: '1.2rem',
              }}
            >
              <div
                style={{
                  background: 'rgba(16,185,129,0.05)',
                  border: '1px solid rgba(16,185,129,0.15)',
                  borderRadius: '8px',
                  padding: '1rem',
                }}
              >
                <p
                  style={{
                    color: '#10b981',
                    fontSize: '0.8rem',
                    marginBottom: '0.4rem',
                  }}
                >
                  ✅ EXPECTED
                </p>
                <p style={{ color: '#f0f4ff', fontSize: '0.9rem' }}>
                  {report.expected}
                </p>
              </div>
              <div
                style={{
                  background: 'rgba(239,68,68,0.05)',
                  border: '1px solid rgba(239,68,68,0.15)',
                  borderRadius: '8px',
                  padding: '1rem',
                }}
              >
                <p
                  style={{
                    color: '#ef4444',
                    fontSize: '0.8rem',
                    marginBottom: '0.4rem',
                  }}
                >
                  ❌ ACTUAL
                </p>
                <p style={{ color: '#f0f4ff', fontSize: '0.9rem' }}>
                  {report.actual}
                </p>
              </div>
            </div>

            {/* Notes */}
            <div>
              <p
                style={{
                  color: '#8892a4',
                  fontSize: '0.8rem',
                  marginBottom: '0.4rem',
                }}
              >
                NOTES
              </p>
              <p style={{ color: '#f0f4ff', fontSize: '0.9rem' }}>
                {report.notes}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
