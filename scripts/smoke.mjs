// Smoke test: plays a whole small party against a running site and checks the main flows.
//   npm run smoke                              -> http://localhost:3000
//   npm run smoke -- https://your-preview-url  -> any deployment
// Env: ADMIN_PASSWORD (default "santa"), SMOKE_EMAIL=you@gmail.com to receive the test letters
// as you+smoke-a@gmail.com etc. (default: @example.com addresses, nobody receives them).
// VERCEL_BYPASS=<Protection Bypass for Automation secret> reaches protected Vercel previews.
// It REPLACES the participant list, so it refuses to run when real people have joined,
// unless SMOKE_FORCE=1.

const BASE = (process.argv[2] || process.env.SMOKE_URL || 'http://localhost:3000').replace(/\/$/, '');
const ADMIN = process.env.ADMIN_PASSWORD || 'santa';
const PEOPLE = ['Smoke An', 'Smoke Bình', 'Smoke Chi'];

const emailFor = (i) => {
  const tag = `smoke-${'abc'[i]}-${Date.now().toString(36)}`;
  const own = process.env.SMOKE_EMAIL;
  if (!own) return `${tag}@example.com`;
  const [user, domain] = own.split('@');
  return `${user}+${tag}@${domain}`;
};

let failures = 0;
const ok = (name) => console.log(`  ✅ ${name}`);
const bad = (name, detail) => {
  failures++;
  console.log(`  ❌ ${name}${detail ? `\n     ${detail}` : ''}`);
};
const check = (name, cond, detail) => (cond ? ok(name) : bad(name, detail));
const section = (title) => console.log(`\n${title}`);

async function call(path, { method = 'GET', body, sid, admin, lang = 'vi', redirect = 'follow' } = {}) {
  const headers = { 'x-lang': lang };
  if (process.env.VERCEL_BYPASS) headers['x-vercel-protection-bypass'] = process.env.VERCEL_BYPASS;
  if (body) headers['Content-Type'] = 'application/json';
  if (sid) headers.Cookie = `sid=${sid}`;
  if (admin !== undefined) headers['x-admin-password'] = admin;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined, redirect });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  const sidCookie = /sid=([a-f0-9]+)/.exec(res.headers.get('set-cookie') || '')?.[1];
  return { status: res.status, json, text, sid: sidCookie, res };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log(`🎅 Smoke test for ${BASE}`);

  section('Pages');
  const home = await call('/');
  check('"/" opens the home page', home.status === 200 && home.text.includes('data-i18n'), `status ${home.status}`);
  for (const p of ['/spin.html', '/admin.html', '/i18n.js', '/common.js', '/styles.css', '/img/mascots/santa.svg', '/img/mascots/sleigh.svg', '/img/mascots/row.png']) {
    const r = await call(p);
    check(`${p} loads`, r.status === 200, `status ${r.status}`);
  }
  const melted = await call('/m/not-a-real-token');
  check('Unknown mission link shows the "melted" page', melted.status === 404 && melted.text.includes('<html'), `status ${melted.status}`);

  section('Senior Santa');
  const wrong = await call('/api/admin/state', { admin: 'definitely-wrong' });
  check('Wrong admin password is refused', wrong.status === 401, `status ${wrong.status}`);
  const state = await call('/api/admin/state', { admin: ADMIN });
  if (state.status !== 200) {
    bad('Admin password works', `status ${state.status}. Set ADMIN_PASSWORD to the site's admin password.`);
    return;
  }
  ok('Admin password works');
  const real = state.json.participants.filter((p) => p.email && !p.email.includes('smoke-'));
  if (real.length && process.env.SMOKE_FORCE !== '1') {
    bad('Site has no real players', `${real.length} real people already joined here. This test would replace them, so it stopped. Use a staging site (or SMOKE_FORCE=1 if you are sure).`);
    return;
  }
  // The previous run's draw is still there, and people cannot be removed while a draw is running.
  await call('/api/admin/reset-draw', { method: 'POST', admin: ADMIN });
  const saved = await call('/api/admin/participants', { method: 'PUT', admin: ADMIN, body: { participants: PEOPLE.map((name) => ({ name })) } });
  check('Senior Santa can set up 3 players', saved.status === 200 && saved.json.participants.length === 3, saved.text.slice(0, 200));
  const chars = saved.json.participants;

  section('Junior Santas join');
  const badEmail = await call('/api/join', { method: 'POST', body: { email: 'nope' }, lang: 'vi' });
  const badEmailEn = await call('/api/join', { method: 'POST', body: { email: 'nope' }, lang: 'en' });
  check('Bad email is refused, in Vietnamese and in English', badEmail.status === 400 && badEmailEn.status === 400 && badEmail.json?.error !== badEmailEn.json?.error,
    `vi: ${badEmail.json?.error} | en: ${badEmailEn.json?.error}`);

  const players = [];
  for (const [i, c] of chars.entries()) {
    const email = emailFor(i);
    const lang = i === 2 ? 'en' : 'vi';
    const first = await call('/api/join', { method: 'POST', body: { email }, lang });
    check(`${c.name}: a new email is asked to pick a character`, first.json?.needsCharacter === true, first.text.slice(0, 200));
    const join = await call('/api/join', { method: 'POST', body: { email, characterId: c.id }, lang });
    check(`${c.name}: joins as ${c.name}`, join.status === 200 && join.sid, join.text.slice(0, 200));
    players.push({ ...c, email, lang, sid: join.sid });
  }
  const steal = await call('/api/join', { method: 'POST', body: { email: emailFor(0).replace('smoke-a', 'smoke-x'), characterId: chars[0].id } });
  check('A taken character cannot be claimed by another email', steal.status === 409, `status ${steal.status}`);
  const again = await call('/api/join', { method: 'POST', body: { email: players[0].email } });
  check('Same email logs straight back in', again.status === 200 && again.sid, again.text.slice(0, 200));

  section('Wish list');
  const [a, b, c] = players;
  const me = await call('/api/me', { sid: a.sid });
  check('New player has not answered the Wish list yet', me.json?.me?.wishPrompted === false, JSON.stringify(me.json?.me));
  const save = await call('/api/wishlist', { method: 'PUT', sid: a.sid, body: { wishlist: 'Tất len thật ấm\n\n  Sách tô màu  ' } });
  check('Saving a Wish list keeps one wish per line', save.json?.wishlist === 'Tất len thật ấm\nSách tô màu', JSON.stringify(save.json));
  const skip = await call('/api/wishlist/skip', { method: 'POST', sid: b.sid });
  check('"Để sau" (later) works', skip.status === 200, `status ${skip.status}: ${skip.text.slice(0, 120)}`);
  await call('/api/wishlist/skip', { method: 'POST', sid: c.sid });
  const meB = await call('/api/me', { sid: b.sid });
  check('After "later" the popup is no longer forced', meB.json?.me?.wishPrompted === true);
  const noSid = await call('/api/wishlist/skip', { method: 'POST' });
  check('Logged-out requests are refused', noSid.status === 401, `status ${noSid.status}`);

  section('Spin');
  const receivers = new Map();
  for (const p of players) {
    const spin = await call('/api/spin', { method: 'POST', sid: p.sid, lang: p.lang });
    if (spin.status !== 200) { bad(`${p.name} spins`, spin.text.slice(0, 200)); continue; }
    receivers.set(p.id, spin.json.receiver?.id);
    check(`${p.name} spins and never draws themself`, spin.json.receiver && spin.json.receiver.id !== p.id);
  }
  check('Everyone has a different giftee', new Set(receivers.values()).size === players.length, JSON.stringify([...receivers]));
  const spinAgain = await call('/api/spin', { method: 'POST', sid: a.sid });
  check('Spinning again keeps the same giftee', spinAgain.json?.already === true && spinAgain.json.receiver.id === receivers.get(a.id));

  const giverOfA = players.find((p) => receivers.get(p.id) === a.id);
  const seen = await call('/api/me', { sid: giverOfA.sid });
  check(`${a.name}'s Secret Santa sees ${a.name}'s Wish list`, seen.json?.receiver?.wishlist?.includes('Sách tô màu'), JSON.stringify(seen.json?.receiver));

  section('Mission letters');
  for (const p of players) {
    let status = null;
    for (let i = 0; i < 20 && status !== 'sent' && status !== 'failed'; i++) {
      status = (await call('/api/mission-mail', { method: 'POST', sid: p.sid })).json?.mail?.status;
      if (status !== 'sent' && status !== 'failed') await sleep(1500);
    }
    check(`${p.name}: mission letter sent to ${p.email}`, status === 'sent', `status: ${status}`);
  }

  section('Secrecy');
  const adm = await call('/api/admin/state', { admin: ADMIN });
  const ids = new Set(players.map((p) => p.id));
  const leaked = adm.json.participants.some((p) => Object.entries(p).some(([k, v]) => k !== 'id' && ids.has(v)));
  check('Senior Santa cannot see who drew whom', !leaked, 'the admin page data contains who drew whom');
  check('Senior Santa sees that all 3 have spun', adm.json.progress?.done === 3, JSON.stringify(adm.json.progress));

  section('Wish list update after the draw');
  const update = await call('/api/wishlist', { method: 'PUT', sid: a.sid, body: { wishlist: 'Tất len thật ấm\nSách tô màu\nMóc khoá chim cánh cụt' } });
  check(`Updating notifies ${a.name}'s Secret Santa`, update.json?.notified === true, JSON.stringify(update.json));
  const same = await call('/api/wishlist', { method: 'PUT', sid: a.sid, body: { wishlist: 'Tất len thật ấm\nSách tô màu\nMóc khoá chim cánh cụt' } });
  check('Saving without changes sends nothing', same.json?.notified === false, JSON.stringify(same.json));

  // The draw is kept so the test letters can still be opened; the next run resets it.
  console.log('\n  ℹ️  The 3 "Smoke" players and their draw stay on the site so you can open the test letters.');
  console.log('     Before the real party: admin page → Reset draw, then remove the Smoke players.');
}

main()
  .catch((err) => bad('Test crashed', err.stack))
  .finally(() => {
    console.log(failures ? `\n❌ ${failures} check(s) failed.` : '\n🎄 All checks passed!');
    process.exitCode = failures ? 1 : 0;
  });
