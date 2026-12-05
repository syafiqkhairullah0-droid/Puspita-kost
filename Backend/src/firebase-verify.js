import { createHash } from "node:crypto";

/**
 * Verifikasi Firebase ID token tanpa service account.
 *
 * Token diperiksa lewat Identity Toolkit accounts:lookup: endpoint itu hanya
 * mengembalikan user kalau tanda tangan token sah dan diterbitkan Google untuk
 * project yang API key-nya dipakai, jadi ini cukup untuk memastikan login.
 * Service account hanya diperlukan kalau backend juga perlu Admin SDK penuh
 * (mis. membaca/menulis Firestore langsung).
 *
 * Catatan: endpoint tokeninfo Google menolak token project ini dengan
 * "invalid_token / Invalid Value" walau accounts:lookup menerimanya, jadi
 * jangan dipakai sebagai sumber kebenaran di sini.
 */

const LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup";
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;
const verifiedTokens = new Map();

function tokenKey(idToken) {
  return createHash("sha256").update(idToken, "utf8").digest("hex");
}

function pruneCache() {
  if (verifiedTokens.size <= CACHE_MAX_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of verifiedTokens) {
    if (entry.expiresAt <= now) verifiedTokens.delete(key);
  }
  // Kalau masih penuh, buang entri tertua (Map menjaga urutan insert).
  while (verifiedTokens.size > CACHE_MAX_ENTRIES) {
    verifiedTokens.delete(verifiedTokens.keys().next().value);
  }
}

export async function verifyFirebaseIdToken(idToken) {
  const apiKey = process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY;
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) return null;
  if (typeof idToken !== "string" || !idToken) return null;

  const cacheKey = tokenKey(idToken);
  const cached = verifiedTokens.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.user;
  if (cached) verifiedTokens.delete(cacheKey);

  let payload;
  try {
    const response = await fetch(`${LOOKUP_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      // Jangan biarkan request admin menggantung bila Google lambat.
      signal: AbortSignal.timeout(5000),
    });
    // 400 berarti token tidak valid/kedaluwarsa; 403/429 berarti masalah kuota.
    if (!response.ok) return null;
    payload = await response.json();
  } catch {
    // Google tidak terjangkau: perlakukan gagal, jangan pernah meloloskan.
    return null;
  }

  const user = Array.isArray(payload?.users) ? payload.users[0] : null;
  if (!user?.email || user.disabled === true) return null;

  const verifiedUser = {
    email: String(user.email).toLowerCase(),
    uid: user.localId || null,
    emailVerified: user.emailVerified === true,
  };
  pruneCache();
  verifiedTokens.set(cacheKey, {
    user: verifiedUser,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return verifiedUser;
}
