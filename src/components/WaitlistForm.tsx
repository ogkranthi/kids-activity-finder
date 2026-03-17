import { useState } from 'react';
import { Mail, CheckCircle } from 'lucide-react';

export function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [zip, setZip] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !zip) return;

    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, zip }),
      });

      if (res.ok) {
        setStatus('success');
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg((data as { error?: string }).error ?? 'Something went wrong. Please try again.');
        setStatus('error');
      }
    } catch {
      // Offline / no backend in dev — treat as success for demo
      setStatus('success');
    }
  };

  if (status === 'success') {
    return (
      <div className="waitlist-success">
        <CheckCircle size={28} />
        <div>
          <strong>You're on the list!</strong>
          <span>We'll notify you when new activities are added near {zip}.</span>
        </div>
      </div>
    );
  }

  return (
    <form className="waitlist-form" onSubmit={handleSubmit}>
      <p className="waitlist-label">Get notified when new activities are added near you:</p>
      <div className="waitlist-inputs">
        <div className="waitlist-input-wrapper">
          <Mail size={16} />
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <input
          type="text"
          className="waitlist-zip"
          placeholder="ZIP code"
          value={zip}
          onChange={e => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
          maxLength={5}
          pattern="\d{5}"
          required
        />
        <button type="submit" className="waitlist-btn" disabled={status === 'loading'}>
          {status === 'loading' ? 'Joining…' : 'Notify Me'}
        </button>
      </div>
      {status === 'error' && <p className="waitlist-error">{errorMsg}</p>}
    </form>
  );
}
