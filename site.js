/* Sunrise Zoo website. When a store says yes, change ONLY this block:
   state: 'soon' (default), 'preorder' or 'live'; url: the store page address. Every page switches by itself. */
const STORES = {
  ios:     {state: 'soon', url: ''},
  android: {state: 'soon', url: ''}
};
const FORMS = 'https://docs.google.com/forms/d/e/';
const SIGNUP = {id: '1FAIpQLSfiVl-gWYAudRt8dPUuXaH4rQ4mtCS5rnUzNidA2-Z9SxPVJg', email: 1440630153, phone: 528358181, from: 1830404305};
const VISITS = {id: '1FAIpQLSdDqbEIckyJQLRz7Q35Z7dseylnqdlKBhP44eFFdNaUQVh8Tw', from: 792750493, page: 999699593, what: 280811395};

{
  const post = (form, fields) => fetch(FORMS + form.id + '/formResponse', {
    method: 'POST', mode: 'no-cors', keepalive: true,
    body: new URLSearchParams(Object.entries(fields).map(([k, v]) => ['entry.' + form[k], v]))
  });

  /* Which platform sent this visitor: the short link says so, or else the page they came from. */
  const clean = s => (s || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
  const SEEN = [['tiktok', 'tiktok'], ['instagram', 'instagram'], ['youtu', 'youtube'], ['facebook', 'facebook'], ['threads', 'threads'],
    ['t.co', 'x'], ['twitter', 'x'], ['x.com', 'x'], ['reddit', 'reddit'], ['pinterest', 'pinterest'], ['linkedin', 'linkedin'], ['lnkd', 'linkedin'],
    ['google', 'google'], ['bing', 'bing'], ['duckduckgo', 'duckduckgo']];
  const store = {get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }};
  const q = new URLSearchParams(location.search);
  const where = () => {
    let host = ''; try { host = new URL(document.referrer).hostname; } catch (e) {}
    if (!host || host === location.hostname) return 'direct';
    const hit = SEEN.find(([k]) => k.includes('.') ? host === k || host.endsWith('.' + k) : host.includes(k));
    return hit ? hit[1] : clean(host);
  };
  const from = clean(q.get('from') || q.get('utm_source')) || store.get('from') || where();
  store.set('from', from);

  const quiet = navigator.globalPrivacyControl || navigator.doNotTrack === '1' || !/github\.io$/.test(location.hostname) || q.has('nocount');
  if (quiet && q.has('nocount')) store.set('quiet', '1');
  const page = location.pathname.replace(/index\.html$|\.html$/, '') || '/';
  const count = what => { if (!quiet && !store.get('quiet')) post(VISITS, {from, page, what}).catch(() => {}); };
  if (!store.get('seen' + page)) { store.set('seen' + page, '1'); count('visit'); }

  /* Store buttons */
  const NAMES = {ios: 'App Store', android: 'Google Play'};
  const open = Object.keys(STORES).filter(k => STORES[k].state !== 'soon' && /^https:\/\//.test(STORES[k].url));
  for (const box of document.querySelectorAll('.stores')) for (const k of open) {
    const a = document.createElement('a');
    a.className = 'btn store'; a.href = STORES[k].url;
    a.textContent = (STORES[k].state === 'preorder' ? 'Pre-order on the ' : k === 'ios' ? 'Download on the ' : 'Get it on ') + NAMES[k];
    a.addEventListener('click', () => count('store-' + k));
    box.append(a);
  }
  for (const el of document.querySelectorAll('[data-until]')) if (open.includes(el.dataset.until)) el.hidden = true;
  for (const el of document.querySelectorAll('[data-after]')) if (open.includes(el.dataset.after) && STORES[el.dataset.after].state === (el.dataset.state || 'live')) el.hidden = false;
  for (const a of document.querySelectorAll('[data-count]')) a.addEventListener('click', () => count(a.dataset.count));

  /* Launch list */
  for (const f of document.querySelectorAll('form.join')) {
    if (/android/i.test(navigator.userAgent)) f.querySelector('[value=Android]').checked = true;
    const msg = f.parentElement.querySelector('.msg'), btn = f.querySelector('button');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const d = new FormData(f), email = String(d.get('email')).trim(), phone = d.get('phone');
      if (d.get('website')) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'That email looks incomplete. Please check it.'; return; }
      btn.disabled = true; btn.textContent = 'Sending';
      try {
        await post(SIGNUP, {email, phone, from});
        count('signup'); f.hidden = true;
        msg.textContent = phone === 'Android' ? "You're on the list. You can also play the Android test today:" : "You're on the list. We'll email you when the gates open.";
        if (phone === 'Android') { const a = document.createElement('a'); a.className = 'btn'; a.style.marginTop = '14px'; a.href = '/testers'; a.textContent = 'Join the Android test'; msg.after(a); }
      } catch (err) {
        btn.disabled = false; btn.textContent = 'Get launch news';
        msg.textContent = "That didn't go through. Check your connection and try again, or email sunrisezoomergepark@gmail.com.";
      }
    });
  }

  /* The gameplay clip plays only while it is on screen, and never if the phone asks for less motion */
  const v = document.querySelector('.phone video');
  if (v && !matchMedia('(prefers-reduced-motion:reduce)').matches && 'IntersectionObserver' in window)
    new IntersectionObserver(([x]) => { x.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, {threshold: .3}).observe(v);
}
