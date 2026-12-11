import express from 'express';
import crypto from 'node:crypto';
import * as store from './lib/store.js';
import { initMailer, sendLoginEmail, sendAssignmentEmail, sendWishUpdateEmail } from './lib/mailer.js';

const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'santa';
const LOGIN_TOKEN_TTL = 3 * 24 * 60 * 60 * 1000;
const SESSION_TTL = 30 * 24 * 60 * 60 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Links in emails need the public address. BASE_URL wins; otherwise use the address the request came in on.
let BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
function rememberBaseUrl(req) {
  if (process.env.BASE_URL) return;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0];
  if (host) BASE_URL = `${proto}://${host}`;
}

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '4mb' }));
app.use(express.static('public'));
app.use('/uploads', express.static(store.UPLOAD_DIR, { maxAge: '7d' }));
// On Vercel, public/ lives on the CDN and the function never sees it, so send the home page there.
app.get('/', (req, res) => res.redirect('/index.html'));

// Each dynamic request loads the database, runs, then saves, all while holding the lock.
app.use(['/api', '/auth', '/m'], async (req, res, next) => {
  rememberBaseUrl(req);
  let unlock;
  try {
    unlock = await store.lock();
    await store.load();
  } catch (err) {
    unlock?.();
    return next(err);
  }
  let done = false;
  const finish = async () => {
    if (done) return;
    done = true;
    try { await store.flush(); } finally { await unlock(); }
  };
  // Write before the response goes out, so the next request (maybe on another instance) sees it.
  for (const m of ['json', 'send', 'redirect']) {
    const orig = res[m].bind(res);
    res[m] = (...args) => {
      finish().then(() => orig(...args), (err) => { console.error('save failed:', err); res.status(500); orig({ error: msg(req, 'saveFailed') }); });
      return res;
    };
  }
  res.on('close', finish);
  next();
});

// Messages players can see. Admin-only messages stay in English.
const MESSAGES = {
  vi: {
    login: 'Bạn hãy đăng nhập lại bằng email của mình nhé.',
    badEmail: 'Bạn nhập email hợp lệ để Santa Trưởng gửi thư nhiệm vụ nhé.',
    nobody: 'Santa Trưởng chưa thêm ai vào danh sách. Bạn quay lại sau nhé!',
    gone: 'Santa này không còn trong danh sách nữa.',
    taken: '{name} đã được người khác chọn. Nếu đó thật sự là bạn, hãy nhờ Santa Trưởng giúp.',
    notFound: 'Hmm, Santa Trưởng không tìm thấy email này trong danh sách.',
    tooSoon: 'Link vừa được gửi rồi. Bạn đợi một phút rồi kiểm tra hòm thư (và mục Spam) nhé.',
    mailBag: 'Tuần lộc làm rơi túi thư rồi. Bạn thử lại nhé.',
    wheelClosed: 'Từ từ đã! Vòng quay sẽ mở khi có thêm một Santa nữa.',
    wheelEmpty: 'Không còn ai trên vòng quay cho bạn. Bạn hỏi ban tổ chức nhé.',
    spinFirst: 'Bạn quay vòng quay trước đã!',
    saveFailed: 'Chưa lưu được, bạn thử lại nhé.',
    tooLarge: 'Tệp tải lên quá lớn.',
    oops: 'Xưởng quà đang trục trặc một chút, bạn thử lại nhé.',
  },
  en: {
    login: 'Please log in again with your email.',
    badEmail: 'Please enter a valid email so Senior Santa can send your mission.',
    nobody: 'Senior Santa has not added anyone yet. Check back soon!',
    gone: 'That Santa is not on the list anymore.',
    taken: '{name} has already been picked by someone else. If that is really you, ask Senior Santa for help.',
    notFound: "Hmm, Senior Santa can't find that email on the nice list.",
    tooSoon: 'A link was just sent. Check your inbox (and spam) in a minute.',
    mailBag: 'The reindeer dropped the mail bag. Please try again.',
    wheelClosed: 'Hold your reindeer! The wheel opens once a second Santa joins.',
    wheelEmpty: 'There is nobody left on the wheel for you. Ask the organizer for help.',
    spinFirst: 'Spin the wheel first!',
    saveFailed: 'Could not save, please try again.',
    tooLarge: 'Upload too large.',
    oops: 'Something went wrong in the workshop.',
  },
};
const LANGS = Object.keys(MESSAGES);
const headerLang = (req) => (LANGS.includes(req.headers['x-lang']) ? req.headers['x-lang'] : null);
const langOf = (req) => headerLang(req) || req.user?.lang || 'vi';
const msg = (req, key, vars = {}) => MESSAGES[langOf(req)][key].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

const db = () => store.get();
const findById = (id) => db().participants.find((p) => p.id === id);
const publicP = (p) => p && { id: p.id, name: p.name, photo: p.photo || null };
// Only a person's own Secret Santa ever gets their wish list.
const gifteeP = (p) => p && { ...publicP(p), wishlist: p.wishlist || '' };

function cookies(req) {
  return Object.fromEntries(
    (req.headers.cookie || '').split(';').filter(Boolean).map((c) => {
      const i = c.indexOf('=');
      return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1).trim())];
    }),
  );
}

function createLoginLink(participant) {
  const token = crypto.randomBytes(24).toString('base64url');
  db().loginTokens[token] = { pid: participant.id, exp: Date.now() + LOGIN_TOKEN_TTL };
  return `${BASE_URL}/auth?token=${token}`;
}

function pruneExpired() {
  const now = Date.now();
  for (const [k, v] of Object.entries(db().loginTokens)) if (v.exp < now) delete db().loginTokens[k];
  for (const [k, v] of Object.entries(db().sessions)) if (v.exp < now) delete db().sessions[k];
}

function requireUser(req, res, next) {
  const s = db().sessions[cookies(req).sid];
  const user = s && s.exp > Date.now() && findById(s.pid);
  if (!user) return res.status(401).json({ error: msg(req, 'login') });
  req.user = user;
  const lang = headerLang(req);
  if (lang && user.lang !== lang) {
    user.lang = lang;
    store.save();
  }
  next();
}

function requireAdmin(req, res, next) {
  const given = Buffer.from(String(req.headers['x-admin-password'] || ''));
  const want = Buffer.from(ADMIN_PASSWORD);
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return res.status(401).json({ error: 'Wrong admin password.' });
  }
  next();
}

// ---------- Draw rules ----------

const pickedIds = () => new Set(db().participants.map((p) => p.receiverId).filter(Boolean));

function candidatesFor(giverId) {
  const taken = pickedIds();
  return db().participants.filter((p) => p.id !== giverId && !taken.has(p.id));
}

// Would giving to `receiverId` leave the last remaining giver with only themself to pick?
// With 2+ givers left there is always a valid completion, so that is the only dead end.
function isSafePick(giverId, receiverId) {
  const taken = pickedIds();
  taken.add(receiverId);
  const giversLeft = db().participants.filter((p) => !p.receiverId && p.id !== giverId);
  const receiversLeft = db().participants.filter((p) => !taken.has(p.id));
  return !(giversLeft.length === 1 && receiversLeft.length === 1 && giversLeft[0].id === receiversLeft[0].id);
}

function progress() {
  const ps = db().participants;
  return { total: ps.length, done: ps.filter((p) => p.receiverId).length };
}

function wheelStatus() {
  const ps = db().participants;
  return { open: ps.length >= 2, total: ps.length, claimed: ps.filter((p) => p.email).length };
}

// Someone added after everyone else already has a giftee has nobody but themself left.
// They are slotted into a random existing pair (giver → receiver becomes giver → late → receiver),
// and that giver gets a "change of plans" letter.
function spliceIn(late) {
  const givers = db().participants.filter((p) => p.receiverId && p.id !== late.id);
  if (!givers.length) return null;
  const g = givers[crypto.randomInt(givers.length)];
  late.receiverId = g.receiverId;
  g.receiverId = late.id;
  g.reassignedAt = new Date().toISOString();
  return g;
}

// The letter only carries a QR code / short link, so the sender's "Sent" folder never shows a name.
function createMissionLink(giver) {
  for (const [k, v] of Object.entries(db().missionLinks)) if (v.pid === giver.id) delete db().missionLinks[k];
  const token = crypto.randomBytes(6).toString('base64url');
  db().missionLinks[token] = { pid: giver.id, receiverId: giver.receiverId, createdAt: new Date().toISOString() };
  return `${BASE_URL}/m/${token}`;
}

function currentMissionLink(giver) {
  const found = Object.entries(db().missionLinks).find(([, v]) => v.pid === giver.id && v.receiverId === giver.receiverId);
  return found ? `${BASE_URL}/m/${found[0]}` : createMissionLink(giver);
}

async function mailAssignment(giver, opts) {
  const link = createMissionLink(giver);
  giver.missionMail = 'sending';
  store.save();
  try {
    giver.missionThread = await sendAssignmentEmail(giver, link, db().event, BASE_URL, opts);
  } catch (err) {
    giver.missionMail = 'failed';
    store.save();
    throw err;
  }
  giver.missionMail = 'sent';
  giver.missionEmailedAt = new Date().toISOString();
  store.save();
}

// Back-to-back edits are bundled into one email per this window.
const WISH_NOTICE_GAP = 2 * 60 * 1000;

async function mailWishUpdate(giver) {
  await sendWishUpdateEmail(giver, currentMissionLink(giver), db().event, BASE_URL, giver.missionThread);
  giver.wishNoticeAt = Date.now();
  store.save();
}

// Serverless functions may stop right after responding, so letters are queued by /api/spin
// and sent by a follow-up request (the spin page calls /api/mission-mail while the wheel turns).
function queueMail(giver, opts = {}) {
  db().mailQueue = db().mailQueue.filter((q) => q.pid !== giver.id || q.kind === 'wish');
  db().mailQueue.push({ pid: giver.id, updated: Boolean(opts.updated) });
  giver.missionMail = 'sending';
  store.save();
}

function queueWishNotice(giver) {
  if (db().mailQueue.some((q) => q.pid === giver.id && q.kind === 'wish')) return;
  db().mailQueue.push({ pid: giver.id, kind: 'wish', notBefore: (giver.wishNoticeAt || 0) + WISH_NOTICE_GAP });
  store.save();
}

async function drainMail() {
  const now = Date.now();
  const ready = (q) => !q.notBefore || q.notBefore <= now;
  const queue = db().mailQueue.filter(ready);
  if (!queue.length) return;
  db().mailQueue = db().mailQueue.filter((q) => !ready(q));
  store.save();
  for (const q of queue) {
    const giver = findById(q.pid);
    if (!giver?.receiverId || !giver.email) continue;
    // A fresh mission letter already shows the latest wishes.
    if (q.kind === 'wish' && giver.missionMail !== 'sent') continue;
    const send = q.kind === 'wish' ? mailWishUpdate(giver) : mailAssignment(giver, { updated: q.updated });
    await send.catch((err) => console.error(`${q.kind || 'mission'} email to ${giver.email} failed:`, err.message));
  }
}

// ---------- Participant routes ----------

app.get('/api/event', (req, res) => res.json({ name: db().event.name, date: db().event.date, wheel: wheelStatus() }));

const characters = () => db().participants.map((p) => ({ ...publicP(p), claimed: Boolean(p.email) }));

function startSession(res, pid) {
  const sid = crypto.randomBytes(32).toString('hex');
  db().sessions[sid] = { pid, exp: Date.now() + SESSION_TTL };
  const secure = BASE_URL.startsWith('https://') ? '; Secure' : '';
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL / 1000}${secure}`);
}

// First visit: the email is new, so the person picks which of Senior Santa's characters they are.
// Later visits: the email is already linked, so they go straight in.
app.post('/api/join', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: msg(req, 'badEmail') });

  let p = db().participants.find((x) => x.email === email);
  if (!p) {
    const characterId = req.body?.characterId;
    if (!characterId) {
      if (!db().participants.length) return res.status(409).json({ error: msg(req, 'nobody') });
      return res.json({ needsCharacter: true, characters: characters() });
    }
    p = findById(characterId);
    if (!p) return res.status(404).json({ error: msg(req, 'gone') });
    if (p.email) return res.status(409).json({ error: msg(req, 'taken', { name: p.name }) });
    p.email = email;
    p.claimedAt = new Date().toISOString();
  }
  p.lang = langOf(req);
  pruneExpired();
  startSession(res, p.id);
  store.save();
  res.json({ ok: true });
});

const lastLoginRequest = new Map();

app.post('/api/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const p = db().participants.find((x) => x.email === email);
  if (!p) return res.status(404).json({ error: msg(req, 'notFound') });

  const last = lastLoginRequest.get(p.id) || 0;
  if (Date.now() - last < 60_000) return res.status(429).json({ error: msg(req, 'tooSoon') });
  lastLoginRequest.set(p.id, Date.now());

  pruneExpired();
  const link = createLoginLink(p);
  store.save();
  try {
    await sendLoginEmail(p, link, db().event);
    res.json({ ok: true });
  } catch (err) {
    console.error('login email failed:', err);
    res.status(502).json({ error: msg(req, 'mailBag') });
  }
});

app.get('/auth', (req, res) => {
  const t = db().loginTokens[String(req.query.token || '')];
  if (!t || t.exp < Date.now() || !findById(t.pid)) return res.redirect('/?error=expired');
  startSession(res, t.pid);
  store.save();
  res.redirect('/spin.html');
});

app.post('/api/logout', (req, res) => {
  delete db().sessions[cookies(req).sid];
  store.save();
  res.setHeader('Set-Cookie', 'sid=; HttpOnly; Path=/; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/me', requireUser, async (req, res) => {
  // Catches any letter left in the queue, e.g. if the spinner closed the tab mid-spin.
  if (db().mailQueue.length) await drainMail();
  const me = req.user;
  const wheel = wheelStatus();
  res.json({
    me: { ...publicP(me), email: me.email, wishlist: me.wishlist || '', wishPrompted: Boolean(me.wishPrompted || me.wishlist) },
    event: db().event,
    receiver: gifteeP(findById(me.receiverId)),
    mail: { status: me.missionMail || (me.receiverId ? 'sending' : null), to: me.email },
    wheel,
    joined: db().participants.map(publicP),
    // The wheel always shows everyone but yourself, so it never reveals who is already taken.
    // The real pick is made in /api/spin from the people still waiting for a Santa.
    candidates: me.receiverId || !wheel.open ? [] : db().participants.filter((p) => p.id !== me.id).map(publicP),
    progress: progress(),
  });
});

app.post('/api/spin', requireUser, (req, res) => {
  const me = req.user;
  if (me.receiverId) return res.json({ receiver: gifteeP(findById(me.receiverId)), already: true });
  if (!wheelStatus().open) return res.status(409).json({ error: msg(req, 'wheelClosed') });

  const candidates = candidatesFor(me.id);
  let reassigned = null;
  if (candidates.length) {
    const safe = candidates.filter((c) => isSafePick(me.id, c.id));
    const pool = safe.length ? safe : candidates;
    me.receiverId = pool[crypto.randomInt(pool.length)].id;
  } else {
    reassigned = spliceIn(me);
    if (!reassigned) return res.status(409).json({ error: msg(req, 'wheelEmpty') });
  }
  const pick = findById(me.receiverId);
  me.spunAt = new Date().toISOString();
  store.save();

  if (reassigned) queueMail(reassigned, { updated: true });
  queueMail(me);
  res.json({ receiver: gifteeP(pick), progress: progress(), mail: { status: 'sending', to: me.email } });
});

app.post('/api/mission-mail', requireUser, async (req, res) => {
  await drainMail();
  const me = req.user && findById(req.user.id);
  res.json({ mail: { status: me?.missionMail || null, to: me?.email } });
});

app.put('/api/wishlist', requireUser, (req, res) => {
  const lines = String(req.body?.wishlist ?? '').replace(/\r/g, '').split('\n').map((l) => l.trim().slice(0, 300));
  const wishlist = lines.filter(Boolean).slice(0, 20).join('\n');
  const me = req.user;
  const changed = wishlist !== (me.wishlist || '');
  me.wishlist = wishlist;
  me.wishPrompted = true;
  if (changed) me.wishlistUpdatedAt = new Date().toISOString();
  const santa = changed && db().participants.find((p) => p.receiverId === me.id && p.email);
  if (santa) queueWishNotice(santa);
  store.save();
  res.json({ wishlist, notified: Boolean(santa) });
});

app.post('/api/wishlist/skip', requireUser, (req, res) => {
  req.user.wishPrompted = true;
  store.save();
  res.json({ ok: true });
});

app.post('/api/resend-mission', requireUser, async (req, res) => {
  if (!req.user.receiverId) return res.status(400).json({ error: msg(req, 'spinFirst') });
  try {
    await mailAssignment(req.user);
    res.json({ ok: true });
  } catch (err) {
    console.error('mission email failed:', err);
    res.status(502).json({ error: msg(req, 'mailBag') });
  }
});

// ---------- Mission link (opened from the QR code in the letter) ----------

const MASCOT_IDS = ['penguin', 'duck', 'otter', 'cat', 'clownfish', 'santa', 'polarbear'];
function mascotFor(id = '') {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `/img/mascots/${MASCOT_IDS[h % MASCOT_IDS.length]}.svg`;
}
const escHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const MISSION = {
  vi: {
    meltedTitle: 'Không tìm thấy nhiệm vụ',
    melted: 'Link nhiệm vụ này đã tan như tuyết',
    meltedText: 'Có thể nó đã được thay bằng một lá thư mới hơn. Bạn kiểm tra email mới nhất từ Santa Trưởng nhé.',
    sealed: 'Nhiệm vụ niêm phong của {name}',
    sealedText: 'Chỉ <b>{name}</b> mới được mở trang này. Nếu bạn không phải {name}, hãy đóng trang lại và đừng nhìn trộm nhé!',
    open: 'Tôi là {name}, mở nhiệm vụ',
    secretTitle: 'Nhiệm vụ bí mật của {name}',
    heading: 'Santa Nhí {name}',
    giftee: 'Người nhận quà bí mật của bạn là',
    prepare: 'Hãy chuẩn bị một món quà thật ý nghĩa{budget} và giữ bí mật nhé!',
    budget: ' (ngân sách: {budget})',
    wish: 'Điều ước của {name}',
    noWish: 'Chưa có điều ước nào. Lát nữa bạn xem lại trang này nhé, có thể {name} sẽ viết thêm!',
  },
  en: {
    meltedTitle: 'Mission not found',
    melted: 'This mission link has melted',
    meltedText: 'It may have been replaced by a newer letter. Please check your latest email from Senior Santa.',
    sealed: 'Sealed mission for {name}',
    sealedText: 'Only <b>{name}</b> should open this. If you are not {name}, please close this page without peeking!',
    open: 'I am {name}, open my mission',
    secretTitle: 'Secret mission for {name}',
    heading: 'Junior Santa {name}',
    giftee: 'Your top-secret giftee is',
    prepare: 'Prepare a thoughtful gift{budget} and keep it secret!',
    budget: ' (budget: {budget})',
    wish: "{name}'s wish list",
    noWish: 'No wishes written yet. Check this page again later, {name} might add some!',
  },
};
// Values are escaped; the templates themselves may contain markup.
const mt = (lang, key, vars = {}) => MISSION[lang][key].replace(/\{(\w+)\}/g, (_, k) => (k === 'budget' ? vars[k] : escHtml(vars[k])) ?? '');

function missionPage(title, body, lang = 'vi') {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${escHtml(title)}</title><link rel="icon" href="/img/mascots/santa.svg">
<style>
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box;
    background: #eef6f0 url("/img/snowflakes.svg"); font-family: Georgia, 'Times New Roman', serif; color: #4f4a48; }
  .card { max-width: 380px; width: 100%; background: #fffdf9; border-radius: 22px; padding: 30px 24px; text-align: center;
    border: 5px solid #ee9b9b; box-shadow: 0 12px 30px rgba(125, 110, 100, .15); }
  .hat { width: 64px; height: 64px; }
  h1 { color: #c65a5d; font-size: 24px; margin: 8px 0 18px; }
  .label { color: #c65a5d; font-size: 13px; letter-spacing: 2px; text-transform: uppercase; }
  .pic { width: 170px; height: 170px; border-radius: 50%; object-fit: cover; border: 6px solid #a9d6b6; background: #e4f3e8; margin: 14px auto; display: block; }
  .name { font-size: 34px; font-weight: bold; color: #4b8a62; }
  p { line-height: 1.5; }
  .muted { color: #8a817d; font-size: 14px; }
  .wish { margin-top: 18px; text-align: left; background: #fdf1ee; border: 2px dashed #ee9b9b; border-radius: 16px; padding: 14px 18px; }
  .wish .label { text-align: center; }
  .wish ul { margin: 10px 0 0; padding-left: 20px; line-height: 1.6; }
  .wish a { color: #c65a5d; word-break: break-all; }
  .open { margin-top: 10px; background: #e88a8c; color: #fff; border: 0; border-radius: 30px; padding: 14px 24px;
    font: bold 16px Georgia, serif; cursor: pointer; box-shadow: 0 6px 14px rgba(212, 124, 126, .3); }
</style></head><body><div class="card"><img class="hat" src="/img/mascots/santa.svg" alt="">${body}</div></body></html>`;
}

const linkify = (line) => escHtml(line).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

function wishlistHtml(p, lang) {
  const items = (p.wishlist || '').split('\n').filter(Boolean);
  const label = `<div class="label">${mt(lang, 'wish', { name: p.name })}</div>`;
  if (!items.length) return `<div class="wish">${label}<p class="muted">${mt(lang, 'noWish', { name: p.name })}</p></div>`;
  return `<div class="wish">${label}<ul>${items.map((l) => `<li>${linkify(l)}</li>`).join('')}</ul></div>`;
}

function missionFor(token) {
  const link = db().missionLinks[token];
  const giver = link && findById(link.pid);
  const receiver = giver && giver.receiverId === link.receiverId && findById(giver.receiverId);
  return receiver ? { giver, receiver } : null;
}

const melted = (lang) => missionPage(mt(lang, 'meltedTitle'), `<h1>${mt(lang, 'melted')}</h1>
  <p>${mt(lang, 'meltedText')}</p>`, lang);
const pageLang = (giver) => (LANGS.includes(giver?.lang) ? giver.lang : 'vi');

// Opening the link only shows a sealed cover, so a stray click (or a mail scanner) reveals nothing.
// The giftee only appears after pressing the button, which sends a POST.
app.get('/m/:token', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const m = missionFor(req.params.token);
  if (!m) return res.status(404).send(melted('vi'));
  const lang = pageLang(m.giver);
  const name = { name: m.giver.name };
  res.send(missionPage(MISSION[lang].sealed.replace('{name}', m.giver.name), `<h1>${mt(lang, 'sealed', name)}</h1>
    <p>${mt(lang, 'sealedText', name)}</p>
    <form method="post"><button class="open">${mt(lang, 'open', name)}</button></form>`, lang));
});

app.post('/m/:token', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const m = missionFor(req.params.token);
  if (!m) return res.status(404).send(melted('vi'));
  const { giver, receiver } = m;
  const lang = pageLang(giver);
  const budget = db().event.budget ? mt(lang, 'budget', { budget: escHtml(db().event.budget) }) : '';
  res.send(missionPage(MISSION[lang].secretTitle.replace('{name}', giver.name), `<h1>${mt(lang, 'heading', { name: giver.name })}</h1>
    <div class="label">${mt(lang, 'giftee')}</div>
    <img class="pic" src="${escHtml(receiver.photo || mascotFor(receiver.id))}" alt="">
    <div class="name">${escHtml(receiver.name)}</div>
    <p>${mt(lang, 'prepare', { budget })}</p>
    ${wishlistHtml(receiver, lang)}`, lang));
});

// ---------- Admin routes ----------

function adminState() {
  return {
    event: db().event,
    wheel: wheelStatus(),
    drawStarted: progress().done > 0,
    progress: progress(),
    participants: db().participants.map((p) => ({
      ...publicP(p),
      email: p.email,
      claimed: Boolean(p.claimedAt),
      hasSpun: Boolean(p.receiverId),
      invitedAt: p.invitedAt || null,
      missionEmailedAt: p.missionEmailedAt || null,
    })),
  };
}

app.get('/api/admin/state', requireAdmin, (req, res) => res.json(adminState()));

app.put('/api/admin/event', requireAdmin, (req, res) => {
  const e = req.body || {};
  const clean = (v, max = 300) => String(v ?? '').trim().slice(0, max);
  db().event = {
    name: clean(e.name, 120) || 'North Pole Xmas Party',
    date: clean(e.date, 120),
    location: clean(e.location, 200),
    budget: clean(e.budget, 60),
    note: clean(e.note, 1000),
  };
  store.save();
  res.json(adminState());
});

// Senior Santa owns the list of names and photos. Emails are optional here:
// each person links their own email the first time they pick their character.
// Once the draw has started people can still be added or renamed, but nobody can be removed.
app.put('/api/admin/participants', requireAdmin, async (req, res) => {
  const input = Array.isArray(req.body?.participants) ? req.body.participants : [];
  if (input.length < 2) return res.status(400).json({ error: 'Secret Santa needs at least 2 people.' });

  const seen = new Set();
  const byId = new Map(db().participants.map((p) => [p.id, p]));
  const next = [];

  for (const [i, raw] of input.entries()) {
    const name = String(raw.name || '').trim().slice(0, 60);
    const email = String(raw.email || '').trim().toLowerCase() || null;
    if (!name) return res.status(400).json({ error: `Row ${i + 1}: name is required.` });
    if (email && !EMAIL_RE.test(email)) return res.status(400).json({ error: `Row ${i + 1}: "${email}" is not a valid email.` });
    if (email && seen.has(email)) return res.status(400).json({ error: `Row ${i + 1}: ${email} is listed twice.` });
    if (email) seen.add(email);

    const prev = byId.get(raw.id);
    let photo = null;
    if (typeof raw.photo === 'string' && raw.photo.startsWith('data:')) {
      photo = await store.savePhoto(raw.photo);
      if (!photo) return res.status(400).json({ error: `Row ${i + 1}: photo must be a JPG, PNG or WEBP under 3 MB.` });
    } else if (typeof raw.photo === 'string' && db().participants.some((p) => p.photo === raw.photo)) {
      photo = raw.photo;
    }

    next.push({
      ...prev,
      id: prev?.id || store.newId(),
      name,
      email,
      photo,
      receiverId: prev?.receiverId || null,
      invitedAt: prev?.invitedAt || null,
    });
  }

  const keep = new Set(next.map((p) => p.id));
  if (progress().done > 0 && db().participants.some((p) => !keep.has(p.id))) {
    return res.status(409).json({ error: 'The draw has started, so nobody can be removed. Reset the draw first.' });
  }
  const keepPhotos = new Set(next.map((p) => p.photo).filter(Boolean));
  for (const old of db().participants) if (old.photo && !keepPhotos.has(old.photo)) await store.deletePhoto(old.photo);
  const emailOf = new Map(next.map((p) => [p.id, p.email]));
  // Removed people, or people whose email changed, are logged out.
  for (const [sid, s] of Object.entries(db().sessions)) {
    if (!keep.has(s.pid) || emailOf.get(s.pid) !== byId.get(s.pid)?.email) delete db().sessions[sid];
  }

  db().participants = next;
  store.save();
  res.json(adminState());
});

app.post('/api/admin/invite', requireAdmin, async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? new Set(req.body.ids) : null;
  const targets = db().participants.filter((p) => p.email && (!ids || ids.has(p.id)));
  let sent = 0;
  const failed = [];
  for (const p of targets) {
    try {
      await sendLoginEmail(p, createLoginLink(p), db().event);
      p.invitedAt = new Date().toISOString();
      sent++;
    } catch (err) {
      console.error(`invite to ${p.email} failed:`, err.message);
      failed.push(p.email);
    }
  }
  store.save();
  res.json({ sent, failed, state: adminState() });
});

app.post('/api/admin/reset-draw', requireAdmin, (req, res) => {
  for (const p of db().participants) {
    p.receiverId = null;
    p.spunAt = null;
    p.reassignedAt = null;
    p.missionEmailedAt = null;
    p.missionMail = null;
    p.missionThread = null;
    p.wishNoticeAt = null;
  }
  db().missionLinks = {};
  db().mailQueue = [];
  store.save();
  res.json(adminState());
});

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.type === 'entity.too.large' ? msg(req, 'tooLarge') : err.status === 503 ? err.message : msg(req, 'oops'),
  });
});

export default app;

if (!process.env.VERCEL) {
  await initMailer();
  app.listen(PORT, () => {
    console.log(`🎄 Secret Santa running at ${BASE_URL} (storage: ${store.backend})`);
    console.log(`🔑 Admin page: ${BASE_URL}/admin.html${process.env.ADMIN_PASSWORD ? '' : '  (password: "santa", set ADMIN_PASSWORD to change it)'}`);
  });
}
