import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Redis } from '@upstash/redis';
import { put, del } from '@vercel/blob';

// Two backends with the same interface:
// - Local: a JSON file in DATA_DIR and photos on disk (npm start on your own machine).
// - Vercel: the whole database is one JSON document in Upstash Redis, photos live in Vercel Blob.
// Every request runs while holding a lock (see lock/unlock), so two people spinning at once
// can never pick the same giftee, even across serverless instances.

export const DATA_DIR = path.resolve(process.env.DATA_DIR || 'data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const KEY = process.env.REDIS_KEY || 'secret-santa:db';

export const backend = redis ? 'redis' : 'file';
if (!redis && process.env.VERCEL) {
  console.warn('⚠️  Running on Vercel without Upstash Redis: data will be lost. Add Upstash Redis from the Vercel Marketplace.');
}
if (!redis) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function emptyDb() {
  return {
    event: { name: 'North Pole Xmas Party', date: '', location: '', budget: '', note: '' },
    participants: [],
    sessions: {},
    loginTokens: {},
    missionLinks: {},
    mailQueue: [],
  };
}

let db = emptyDb();
let dirty = false;

export function get() {
  return db;
}

export async function load() {
  let raw = null;
  if (redis) raw = await redis.get(KEY);
  else {
    try { raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { raw = null; }
  }
  db = { ...emptyDb(), ...(raw || {}) };
  dirty = false;
}

// Handlers mark changes with save(); flush() writes them once the request is done.
export function save() {
  dirty = true;
}

export async function flush() {
  if (!dirty) return;
  dirty = false;
  if (redis) return void (await redis.set(KEY, db));
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

// ---------- Lock ----------

const LOCK_KEY = `${KEY}:lock`;
// Long enough to cover sending a letter over SMTP while the lock is held.
const LOCK_TTL = 60000;
let localChain = Promise.resolve();

export async function lock() {
  if (!redis) {
    let release;
    const prev = localChain;
    localChain = new Promise((r) => (release = r));
    await prev;
    return release;
  }
  const token = crypto.randomBytes(8).toString('hex');
  const deadline = Date.now() + 50000;
  while (!(await redis.set(LOCK_KEY, token, { nx: true, px: LOCK_TTL }))) {
    if (Date.now() > deadline) throw Object.assign(new Error('The workshop is too busy, please try again.'), { status: 503 });
    await new Promise((r) => setTimeout(r, 60 + Math.random() * 80));
  }
  return () =>
    redis.eval("if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end", [LOCK_KEY], [token]);
}

// ---------- Photos ----------

export function newId() {
  return crypto.randomBytes(8).toString('hex');
}

export async function savePhoto(dataUrl) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || '');
  if (!match) return null;
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 3 * 1024 * 1024) return null;
  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const file = `${newId()}.${ext}`;
  if (useBlob) {
    const blob = await put(`santa-photos/${file}`, buf, { access: 'public', contentType: `image/${match[1]}` });
    return blob.url;
  }
  fs.writeFileSync(path.join(UPLOAD_DIR, file), buf);
  return `/uploads/${file}`;
}

export async function deletePhoto(url) {
  if (!url) return;
  if (useBlob && /^https:\/\//.test(url)) return void (await del(url).catch(() => {}));
  if (url.startsWith('/uploads/')) fs.rmSync(path.join(UPLOAD_DIR, path.basename(url)), { force: true });
}
