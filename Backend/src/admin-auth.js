import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Login admin memakai email + password dari Backend/.env.
 *
 * ADMIN_PASSWORD diisi -> backend menerbitkan token sesi sendiri dan
 * requireAdmin memverifikasinya. ADMIN_PASSWORD kosong -> login ditolak 503.
 */

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 jam, cukup untuk satu hari kerja
const sessions = new Map();

function hash(value) {
  return createHash("sha256").update(value, "utf8").digest();
}

/**
 * Token sesi disimpan dalam bentuk hash: kalau isi memori proses terbaca,
 * token asli tetap tidak bisa dipakai untuk masuk.
 */
function sessionKey(token) {
  return hash(String(token)).toString("hex");
}

export function localAdminEmail() {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)[0] || "";
}

export function localLoginEnabled() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function createLocalSession() {
  const token = randomToken();
  sessions.set(sessionKey(token), Date.now() + SESSION_TTL_MS);
  return token;
}

/** Membersihkan token yang sudah lewat masa berlakunya. */
export function pruneSessions() {
  const now = Date.now();
  for (const [token, expiresAt] of sessions) {
    if (expiresAt < now) sessions.delete(token);
  }
}

export function verifyLocalSession(token) {
  if (!token) return false;
  pruneSessions();
  const expiresAt = sessions.get(sessionKey(token));
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    sessions.delete(sessionKey(token));
    return false;
  }
  return true;
}

export function dropLocalSession(token) {
  if (token) sessions.delete(sessionKey(token));
}

export function checkLocalPassword(candidate) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || typeof candidate !== "string") return false;
  // Bandingkan hash supaya panjang password tidak bocor lewat waktu eksekusi.
  return timingSafeEqual(hash(candidate), hash(expected));
}

export function randomToken() {
  return randomBytes(32).toString("hex");
}