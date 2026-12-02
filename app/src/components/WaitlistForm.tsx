import React, { useState } from 'react';

// Public Web3Forms access key, injected at build time. Safe to expose in client
// code: it only authorizes sending to the single address the key is registered
// to. Same service the tam-website contact form uses. https://web3forms.com
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY ?? '';

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'ok' }
  | { kind: 'error'; message: string };

const FALLBACK_EMAIL = 'me@prajwalshah.me';

const WaitlistForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget;
    // Honeypot: real users never fill a hidden field.
    if ((form.elements.namedItem('website') as HTMLInputElement)?.value) return;

    const handle = username.trim().replace(/^@/, '');
    if (!handle) {
      setStatus({ kind: 'error', message: 'Enter your GitHub username.' });
      return;
    }
    // GitHub's own rule: alphanumeric or single hyphens, max 39 chars.
    if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(handle)) {
      setStatus({ kind: 'error', message: "That doesn't look like a GitHub username." });
      return;
    }

    // Never pretend a submission succeeded when there is nowhere to send it.
    if (!WEB3FORMS_KEY) {
      setStatus({
        kind: 'error',
        message: `Requests aren't wired up yet. Email ${FALLBACK_EMAIL} and I'll add you.`,
      });
      return;
    }

    setStatus({ kind: 'sending' });
    try {
      // FormData, not JSON. A JSON body sets Content-Type: application/json,
      // which is not CORS-safelisted and so triggers an OPTIONS preflight;
      // Web3Forms answers preflights with 403 and no Access-Control-Allow-Origin,
      // so the browser blocks the request. multipart/form-data is safelisted,
      // so the POST goes straight through as a simple request.
      const payload = new FormData();
      payload.append('access_key', WEB3FORMS_KEY);
      payload.append('subject', `PAS access request: ${handle}`);
      payload.append('from_name', 'prajwalshah.me');
      payload.append('github_username', handle);
      payload.append('profile', `https://github.com/${handle}`);

      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: payload,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setStatus({ kind: 'ok' });
        setUsername('');
      } else {
        setStatus({
          kind: 'error',
          message: data.message || 'Something went wrong. Please try again.',
        });
      }
    } catch {
      setStatus({
        kind: 'error',
        message: 'Could not reach the server. Check your connection and try again.',
      });
    }
  };

  if (status.kind === 'ok') {
    return (
      <p
        role="status"
        className="my-6 text-sm text-primary dark:text-secondary opacity-80"
      >
        Got it. I'll whitelist you and follow up on GitHub.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="my-6 not-prose">
      <label
        htmlFor="pas-github"
        className="block text-xs uppercase tracking-widest opacity-60 mb-2"
      >
        GitHub username
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id="pas-github"
          name="github_username"
          type="text"
          autoComplete="username"
          spellCheck={false}
          placeholder="octocat"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (status.kind === 'error') setStatus({ kind: 'idle' });
          }}
          className="flex-1 min-w-[12rem] bg-transparent border-b border-primary/40 dark:border-secondary/40 px-1 py-1.5 text-sm text-primary dark:text-secondary placeholder:opacity-40 focus:outline-none focus:border-primary dark:focus:border-secondary transition-colors"
        />
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="text-sm text-primary dark:text-secondary underline underline-offset-4 opacity-70 hover:opacity-100 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          {status.kind === 'sending' ? 'Requesting…' : 'Request access'}
        </button>
      </div>
      {/* Honeypot, hidden from people and assistive tech alike. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      {status.kind === 'error' && (
        <p role="alert" className="mt-2 text-xs opacity-80">
          {status.message}
        </p>
      )}
    </form>
  );
};

export default WaitlistForm;
