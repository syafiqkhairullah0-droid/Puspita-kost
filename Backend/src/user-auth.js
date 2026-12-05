import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

/**
 * Akun penghuni: password disimpan sebagai scrypt + salt, sesi berupa token
 * acak di memori. Token hilang saat backend restart sehingga pengguna masuk
 * ulang — sama seperti sesi admin.
 */

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;

const sessions = new Map();
const loginFailures = new Map();

/** Token disimpan sebagai hash di memori, bukan token mentah. */
function sessionKey(token) {
  return createHash("sha256").update(String(token), "utf8").digest("hex");
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  if (typeof password !== "string" || !salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return (
    candidate.length === expected.length &&
    timingSafeEqual(candidate, expected)
  );
}

export function createUserSession(userId) {
  const token = randomBytes(32).toString("hex");
  sessions.set(sessionKey(token), {
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

export function verifyUserSession(token) {
  if (!token) return null;
  const now = Date.now();
  for (const [key, session] of sessions) {
    if (session.expiresAt < now) sessions.delete(key);
  }
  const session = sessions.get(sessionKey(token));
  return session?.userId ?? null;
}

export function dropUserSession(token) {
  if (token) sessions.delete(sessionKey(token));
}

export function loginBlocked(key) {
  if (loginFailures.size > 1000) {
    const now = Date.now();
    for (const [entryKey, entry] of loginFailures) {
      if (now - entry.startedAt > LOGIN_WINDOW_MS) loginFailures.delete(entryKey);
    }
  }
  const entry = loginFailures.get(key);
  if (!entry) return false;
  if (Date.now() - entry.startedAt > LOGIN_WINDOW_MS) {
    loginFailures.delete(key);
    return false;
  }
  return entry.count >= MAX_LOGIN_ATTEMPTS;
}

export function recordLoginFailure(key) {
  const entry = loginFailures.get(key);
  if (!entry || Date.now() - entry.startedAt > LOGIN_WINDOW_MS) {
    loginFailures.set(key, { count: 1, startedAt: Date.now() });
    return;
  }
  entry.count += 1;
}

export function clearLoginFailures(key) {
  loginFailures.delete(key);
}
