import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface TestCase {
  id: string;
  title: string;
  preconditions: string;
  steps: string[];
  expected: string;
  priority: 'High' | 'Medium' | 'Low';
  type: string;
}

export default function Generator() {
  const navigate = useNavigate();
  const [feature, setFeature] = useState('');
  const [loading, setLoading] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function generateTestCases() {
    if (!feature.trim()) {
      setError('Please describe the feature first.');
      return;
    }
    setLoading(true);
    setError('');
    setTestCases([]);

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
              content: `You are a senior QA engineer. Generate 5 structured test cases for the following feature. 
            
Feature: ${feature}

Respond ONLY with a valid JSON array, no markdown, no explanation. Format:
[
  {
    "id": "TC001",
    "title": "Test case title",
    "preconditions": "What must be true before this test",
    "steps": ["Step 1", "Step 2", "Step 3"],
    "expected": "Expected result",
    "priority": "High",
    "type": "Functional"
  }
]`,
            },
          ],
        }),
      });

      const data = await response.json();
      const text = data.content[0].text;
      const parsed = JSON.parse(text);
      setTestCases(parsed);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  }

  function copyAll() {
    const text = testCases
      .map(
        (tc) =>
          `ID: ${tc.id}\nTitle: ${tc.title}\nPreconditions: ${
            tc.preconditions
          }\nSteps:\n${tc.steps
            .map((s, i) => `  ${i + 1}. ${s}`)
            .join('\n')}\nExpected: ${tc.expected}\nPriority: ${
            tc.priority
          }\nType: ${tc.type}`
      )
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const priorityColor = (p: string) =>
    p === 'High' ? '#ef4444' : p === 'Medium' ? '#f59e0b' : '#10b981';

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
        style={{ padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto' }}
      >
        <h1
          style={{
            color: '#f0f4ff',
            fontSize: '1.8rem',
            fontWeight: 800,
            marginBottom: '0.5rem',
          }}
        >
          ⚡ AI Test Case Generator
        </h1>
        <p style={{ color: '#8892a4', marginBottom: '2rem' }}>
          Describe your feature and get structured test cases in seconds.
        </p>

        {/* Input */}
        <textarea
          value={feature}
          onChange={(e) => {
            setFeature(e.target.value);
            setError('');
          }}
          placeholder="Example: User can reset their password by clicking 'Forgot Password', entering their email, and receiving a reset link..."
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
          onClick={generateTestCases}
          disabled={loading}
          style={{
            background: '#00e5ff',
            color: '#000',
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
          {loading ? '⏳ Generating...' : '⚡ Generate Test Cases'}
        </button>

        {/* Results */}
        {testCases.length > 0 && (
          <div style={{ marginTop: '2.5rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
              }}
            >
              <h2 style={{ color: '#f0f4ff', fontWeight: 700 }}>
                {testCases.length} Test Cases Generated
              </h2>
              <button
                onClick={copyAll}
                style={{
                  background: copied ? '#10b981' : 'transparent',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: copied ? '#fff' : '#8892a4',
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  transition: 'all 0.2s',
                }}
              >
                {copied ? '✓ Copied!' : 'Copy All'}
              </button>
            </div>

            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
            >
              {testCases.map((tc) => (
                <div
                  key={tc.id}
                  style={{
                    background: '#0d1220',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                  }}
                >
                  {/* Header */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <span style={{ color: '#8892a4', fontSize: '0.8rem' }}>
                        {tc.id}
                      </span>
                      <h3
                        style={{
                          color: '#f0f4ff',
                          fontWeight: 700,
                          margin: '0.2rem 0 0',
                        }}
                      >
                        {tc.title}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <span
                        style={{
                          background: `${priorityColor(tc.priority)}20`,
                          color: priorityColor(tc.priority),
                          padding: '0.2rem 0.6rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        {tc.priority}
                      </span>
                      <span
                        style={{
                          background: 'rgba(0,229,255,0.08)',
                          color: '#00e5ff',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        {tc.type}
                      </span>
                    </div>
                  </div>

                  {/* Preconditions */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        color: '#8892a4',
                        fontSize: '0.8rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      PRECONDITIONS
                    </p>
                    <p style={{ color: '#f0f4ff', fontSize: '0.9rem' }}>
                      {tc.preconditions}
                    </p>
                  </div>

                  {/* Steps */}
                  <div style={{ marginBottom: '0.75rem' }}>
                    <p
                      style={{
                        color: '#8892a4',
                        fontSize: '0.8rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      STEPS
                    </p>
                    {tc.steps.map((step, i) => (
                      <p
                        key={i}
                        style={{
                          color: '#f0f4ff',
                          fontSize: '0.9rem',
                          margin: '0.2rem 0',
                        }}
                      >
                        {i + 1}. {step}
                      </p>
                    ))}
                  </div>

                  {/* Expected */}
                  <div>
                    <p
                      style={{
                        color: '#8892a4',
                        fontSize: '0.8rem',
                        marginBottom: '0.25rem',
                      }}
                    >
                      EXPECTED RESULT
                    </p>
                    <p style={{ color: '#10b981', fontSize: '0.9rem' }}>
                      {tc.expected}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
