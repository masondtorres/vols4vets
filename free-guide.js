(async () => {
  const option = document.getElementById('email-guide-option');
  if (!option) return;
  const fallback = document.getElementById('guide-download-fallback');
  const name = document.getElementById('guide-name');
  const form = document.getElementById('email-guide-form');
  const status = document.getElementById('email-guide-status');
  const email = document.getElementById('guide-email');
  const submit = form.querySelector('button[type=submit]');
  let widget, token, loading = false, sending = false;
  try {
    const config = await fetch('/api/free-guide', { cache: 'no-store' }).then(res => res.json());
    if (!config.enabled || typeof config.siteKey !== 'string' || !config.siteKey) return;
    option.hidden = false;
    fallback.hidden = true;
    form.addEventListener('focusin', () => {
      if (loading) return;
      loading = true;
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      const failed = () => { fallback.hidden = false; status.textContent = 'Email is unavailable right now. You can still download the PDF above.'; };
      script.onerror = failed;
      script.onload = () => {
        if (!window.turnstile) return failed();
        try {
          widget = window.turnstile.render('#guide-verification', {
            sitekey: config.siteKey, action: 'free_guide', appearance: 'interaction-only',
            callback(value) { token = value; if (!sending) submit.disabled = false; },
            'expired-callback'() { token = null; submit.disabled = true; },
            'error-callback'() { token = null; submit.disabled = true; failed(); }
          });
        } catch { failed(); }
      };
      document.head.append(script);
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!token || sending) return;
      sending = true;
      submit.disabled = true;
      status.textContent = 'Sending your guide…';
      try {
        const res = await fetch('/api/free-guide', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.value, email: email.value, token }), signal: AbortSignal.timeout(14000) });
        if (!res.ok || !(await res.json()).accepted) throw new Error();
        form.hidden = true;
        email.value = '';
        name.value = '';
        status.textContent = 'Check your inbox for the guide. If you don’t see it, check spam.';
      } catch {
        fallback.hidden = false;
        status.textContent = 'We couldn’t send it. Try again in a moment or download the PDF above.';
        token = null;
        if (widget !== undefined) window.turnstile.reset(widget);
      } finally { sending = false; }
    });
  } catch { /* The download is always available when email is offline. */ }
})();
