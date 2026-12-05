/**
 * Pembatas laju sederhana per IP di memori proses.
 *
 * Cukup untuk menahan spam formulir dan tebakan kode booking pada satu
 * instance. Pada serverless, batas berlaku per instance — bukan pengganti
 * WAF/Redis, tetapi tetap memperkecil peluang penyalahgunaan.
 */

const buckets = new Map();
const MAX_BUCKETS = 5000;

export function rateLimit({ name, windowMs, max }) {
  return (request, response, next) => {
    const now = Date.now();
    if (buckets.size > MAX_BUCKETS) {
      for (const [key, entry] of buckets) {
        if (now - entry.startedAt > windowMs) buckets.delete(key);
      }
    }
    const key = `${name}|${request.ip ?? "local"}`;
    const entry = buckets.get(key);
    if (!entry || now - entry.startedAt > windowMs) {
      buckets.set(key, { count: 1, startedAt: now });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.max(
        1,
        Math.ceil((entry.startedAt + windowMs - now) / 1000),
      );
      response.setHeader("Retry-After", String(retryAfter));
      return response.status(429).json({
        error: "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
      });
    }
    return next();
  };
}
