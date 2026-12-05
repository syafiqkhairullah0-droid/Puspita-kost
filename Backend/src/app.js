import cors from "cors";
import express from "express";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { verifyFirebaseIdToken } from "./firebase-verify.js";
import {
  checkLocalPassword,
  createLocalSession,
  dropLocalSession,
  localAdminEmail,
  localLoginEnabled,
  verifyLocalSession,
} from "./admin-auth.js";
import {
  clearLoginFailures,
  createUserSession,
  dropUserSession,
  hashPassword,
  loginBlocked,
  recordLoginFailure,
  verifyPassword,
  verifyUserSession,
} from "./user-auth.js";
import {
  attachBookingPayment,
  createBooking,
  createInquiry,
  createReport,
  createUser,
  findActiveBookingByContact,
  findActiveBookingByUser,
  findUserById,
  findUserByUsername,
  getAdminNotifications,
  getGuestAccess,
  getGuestInfo,
  getKostInfo,
  getRoom,
  listBookings,
  listBookingsByUser,
  listInquiries,
  listReports,
  listRooms,
  provisionSocialUser,
  updateBooking,
  updateGuestInfo,
  updateInquiry,
  updateKostInfo,
  updateReport,
  updateRoom,
  uploadsDirectory,
} from "./store.js";
import { rateLimit } from "./rate-limit.js";

const app = express();

// Di belakang proxy (Vercel/Firebase Hosting) IP asli ada di X-Forwarded-For.
// Nilai hanya dipakai bila diminta lewat TRUST_PROXY atau NODE_ENV=production,
// supaya di lokal header itu tidak bisa dipalsukan untuk melewati rate limit.
const trustProxy = process.env.TRUST_PROXY;
if (trustProxy) {
  app.set(
    "trust proxy",
    Number.isNaN(Number(trustProxy)) ? trustProxy : Number(trustProxy),
  );
} else if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
// Origin yang diizinkan: FRONTEND_ORIGIN (bisa dipisah koma) plus varian
// localhost/127.0.0.1 pada port yang sama. Tanpa ini, membuka dev server
// lewat http://127.0.0.1:5173 (bukan localhost) ditolak 403
// "Origin tidak diizinkan." karena browser mengirim origin apa adanya.
const configuredOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set(configuredOrigins);
for (const origin of configuredOrigins) {
  try {
    const url = new URL(origin);
    for (const host of ["localhost", "127.0.0.1", "[::1]"]) {
      allowedOrigins.add(`${url.protocol}//${host}:${url.port}`);
    }
  } catch {
    // Origin yang bukan URL valid dibiarkan apa adanya di dalam Set.
  }
}
// Domain Firebase Hosting project ini boleh memanggil API tanpa harus
// ditambahkan manual ke FRONTEND_ORIGIN.
const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;
if (firebaseProjectId) {
  allowedOrigins.add(`https://${firebaseProjectId}.web.app`);
  allowedOrigins.add(`https://${firebaseProjectId}.firebaseapp.com`);
}

// Saat development, izinkan juga perangkat lain di jaringan lokal (mis.
// membuka http://192.168.1.10:5173 dari HP). Di produksi aturan tetap ketat.
const allowDevOrigins = process.env.NODE_ENV !== "production";

function isLocalDevOrigin(origin) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname;
    if (
      ["localhost", "127.0.0.1", "::1", "[::1]", "0.0.0.0"].includes(host) ||
      host.endsWith(".local")
    ) {
      return true;
    }
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    const private172 = host.match(/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
    return Boolean(
      private172 &&
        Number(private172[1]) >= 16 &&
        Number(private172[1]) <= 31,
    );
  } catch {
    return false;
  }
}

app.disable("x-powered-by");
app.use((request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  // Data akun/booking tidak boleh tersimpan di cache proxy atau browser.
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Vary", "Origin");
  if (process.env.NODE_ENV === "production" || request.secure) {
    response.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
  next();
});
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.has(origin) ||
        (allowDevOrigins && isLocalDevOrigin(origin))
      ) {
        return callback(null, true);
      }
      const error = new Error(`Origin ${origin} tidak diizinkan.`);
      error.code = "cors/origin";
      return callback(error);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
    maxAge: 600,
  }),
);
// Foto kamar yang diunggah admin; nama file acak sehingga aman di-cache lama.
app.use(
  "/api/uploads",
  express.static(uploadsDirectory, {
    index: false,
    dotfiles: "ignore",
    maxAge: "30d",
    setHeaders(response) {
      // Header global di atas sudah "no-store"; timpa khusus file foto.
      response.setHeader("Cache-Control", "public, max-age=2592000, immutable");
    },
  }),
);
app.use(express.json({ limit: "20kb" }));

app.get("/health", (_request, response) => response.json({ status: "ok" }));

const USERNAME_PATTERN = /^[a-z0-9._-]{3,20}$/i;

const registerLimit = rateLimit({
  name: "register",
  windowMs: 15 * 60 * 1000,
  max: 10,
});
const loginLimit = rateLimit({
  name: "login",
  windowMs: 10 * 60 * 1000,
  max: 30,
});
const bookingLimit = rateLimit({
  name: "booking",
  windowMs: 10 * 60 * 1000,
  max: 10,
});
const inquiryLimit = rateLimit({
  name: "inquiry",
  windowMs: 10 * 60 * 1000,
  max: 10,
});
// Kode booking adalah kunci akses Wi-Fi/check-out, jadi endpoint yang
// memakainya dibatasi agar tidak bisa ditebak massal.
const guestLimit = rateLimit({
  name: "guest",
  windowMs: 10 * 60 * 1000,
  max: 30,
});
const adminLoginLimit = rateLimit({
  name: "admin-login",
  windowMs: 15 * 60 * 1000,
  max: 10,
});
const adminApiLimit = rateLimit({
  name: "admin-api",
  windowMs: 5 * 60 * 1000,
  max: 120,
});

function readBearerToken(request) {
  return request.get("Authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
}

/* ---------- Akun penghuni: daftar, masuk, sesi ---------- */

app.post("/api/auth/register", registerLimit, async (request, response, next) => {
  try {
    const { username, password } = request.body ?? {};
    if (
      typeof username !== "string" ||
      !USERNAME_PATTERN.test(username.trim())
    ) {
      return response.status(400).json({
        error:
          "Username 3–20 karakter, hanya huruf, angka, titik, garis bawah, atau tanda hubung.",
      });
    }
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return response
        .status(400)
        .json({ error: "Password harus 8–72 karakter." });
    }
    const normalized = username.trim().toLowerCase();
    if (await findUserByUsername(normalized)) {
      return response
        .status(409)
        .json({ error: "Username sudah dipakai. Pilih username lain." });
    }
    const { salt, hash } = hashPassword(password);
    const user = await createUser({
      username: normalized,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    });
    return response.status(201).json({
      token: createUserSession(user.id),
      user: { id: user.id, username: user.username },
    });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/auth/login", loginLimit, async (request, response, next) => {
  try {
    const { username, password } = request.body ?? {};
    if (typeof username !== "string" || typeof password !== "string") {
      return response
        .status(400)
        .json({ error: "Isi username dan password." });
    }
    const normalized = username.trim().toLowerCase();
    const attemptKey = `${request.ip ?? "local"}|${normalized}`;
    if (loginBlocked(attemptKey)) {
      return response.status(429).json({
        error:
          "Terlalu banyak percobaan masuk. Tunggu sekitar 10 menit lalu coba lagi.",
      });
    }
    const user = await findUserByUsername(normalized);
    if (
      !user ||
      !verifyPassword(password, user.passwordSalt, user.passwordHash)
    ) {
      recordLoginFailure(attemptKey);
      return response
        .status(401)
        .json({ error: "Username atau password tidak sesuai." });
    }
    clearLoginFailures(attemptKey);
    return response.json({
      token: createUserSession(user.id),
      user: { id: user.id, username: user.username },
    });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/auth/firebase", loginLimit, async (request, response, next) => {
  try {
    const firebaseApiKey =
      process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY;
    if (!firebaseApiKey || !process.env.FIREBASE_PROJECT_ID) {
      return response.status(503).json({
        error:
          "Login Google/Facebook belum aktif di server. Isi FIREBASE_PROJECT_ID dan FIREBASE_API_KEY.",
      });
    }
    const { idToken, provider } = request.body ?? {};
    if (typeof idToken !== "string" || !idToken) {
      return response
        .status(400)
        .json({ error: "Token login sosial tidak ditemukan." });
    }
    const firebaseUser = await verifyFirebaseIdToken(idToken);
    if (!firebaseUser) {
      return response.status(401).json({
        error: "Sesi Google/Facebook tidak valid atau sudah berakhir. Coba masuk lagi.",
      });
    }
    const socialProvider = provider === "facebook" ? "facebook" : "google";
    const user = await provisionSocialUser({
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      verified: firebaseUser.emailVerified,
      provider: socialProvider,
    });
    return response.json({
      token: createUserSession(user.id),
      user: { id: user.id, username: user.username },
    });
  } catch (error) {
    if (error.code === "user/email-linked") {
      return response.status(409).json({ error: error.message });
    }
    if (error.code === "user/no-email") {
      return response.status(400).json({ error: error.message });
    }
    return next(error);
  }
});

app.post("/api/auth/logout", (request, response) => {
  dropUserSession(readBearerToken(request));
  return response.status(204).end();
});

app.get("/api/auth/me", async (request, response, next) => {
  try {
    const userId = verifyUserSession(readBearerToken(request));
    const user = userId ? await findUserById(userId) : null;
    if (!user) {
      return response
        .status(401)
        .json({ error: "Sesi akun tidak valid atau sudah berakhir." });
    }
    const bookings = await listBookingsByUser(user.id);
    const items = [];
    for (const booking of bookings) {
      // Kode akses baru terbit setelah pengelola memverifikasi pembayaran,
      // jadi hanya booking terkonfirmasi yang membawa kode ke akun penghuni.
      const showCode = booking.status === "confirmed";
      const access =
        showCode && booking.code ? await getGuestAccess(booking.code) : null;
      items.push({
        id: booking.id,
        code: showCode ? booking.code : null,
        roomName: booking.roomName,
        roomPrice: booking.roomPrice,
        moveIn: booking.moveIn,
        months: booking.months,
        status: booking.status,
        paymentStatus: booking.paymentStatus ?? "unpaid",
        paymentProof: booking.paymentProof ?? null,
        paymentUploadedAt: booking.paymentUploadedAt ?? null,
        paidAt: booking.paidAt ?? null,
        createdAt: booking.createdAt,
        wifi: access?.ok ? access.wifi : null,
        checkinNote: access?.ok ? access.checkinNote : "",
      });
    }
    const inquiries = (await listInquiries())
      .filter((inquiry) => inquiry.userId === user.id)
      .map((inquiry) => ({
        id: inquiry.id,
        topic: inquiry.topic,
        message: inquiry.message,
        status: inquiry.status,
        reply: inquiry.reply ?? "",
        repliedAt: inquiry.repliedAt ?? null,
        createdAt: inquiry.createdAt,
      }));
    return response.json({
      user: { id: user.id, username: user.username },
      bookings: items,
      inquiries,
    });
  } catch (error) {
    return next(error);
  }
});

app.get("/api/rooms", async (_request, response, next) => {
  try {
    response.json(await listRooms());
  } catch (error) {
    next(error);
  }
});

app.post("/api/bookings", bookingLimit, async (request, response, next) => {
  try {
    // Booking terikat ke akun penghuni supaya satu orang tidak bisa memakai
    // identitas berbeda-beda untuk menambah booking.
    const userId = verifyUserSession(readBearerToken(request));
    const user = userId ? await findUserById(userId) : null;
    if (!user) {
      return response.status(401).json({
        error: "Silakan masuk atau daftar dulu untuk mengajukan sewa.",
      });
    }
    const {
      roomId,
      name,
      phone,
      email,
      moveIn,
      months,
      note = "",
      agreeTerms,
    } = request.body ?? {};
    if (
      typeof roomId !== "string" ||
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.length > 80
    ) {
      return response
        .status(400)
        .json({ error: "Nama dan pilihan kamar wajib diisi dengan benar." });
    }
    if (typeof phone !== "string" || !/^[0-9+() -]{8,20}$/.test(phone.trim())) {
      return response
        .status(400)
        .json({ error: "Nomor WhatsApp tidak valid." });
    }
    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return response.status(400).json({ error: "Alamat email tidak valid." });
    }
    const moveInDate =
      typeof moveIn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(moveIn)
        ? new Date(`${moveIn}T00:00:00.000Z`)
        : null;
    if (
      !moveInDate ||
      Number.isNaN(moveInDate.valueOf()) ||
      moveInDate.toISOString().slice(0, 10) !== moveIn
    ) {
      return response
        .status(400)
        .json({ error: "Tanggal rencana masuk tidak valid." });
    }
    if (moveIn < new Date().toISOString().slice(0, 10)) {
      return response
        .status(400)
        .json({ error: "Tanggal rencana masuk tidak boleh di masa lalu." });
    }
    if (!Number.isInteger(months) || ![1, 3, 6, 12].includes(months)) {
      return response.status(400).json({ error: "Durasi sewa tidak valid." });
    }
    if (typeof note !== "string" || note.length > 300) {
      return response
        .status(400)
        .json({ error: "Catatan maksimal 300 karakter." });
    }
    if (agreeTerms !== true) {
      return response.status(400).json({
        error: "Setujui ketentuan pengajuan sewa sebelum mengirim.",
      });
    }
    const activeForAccount = await findActiveBookingByUser(user.id);
    if (activeForAccount) {
      return response.status(409).json({
        error: `Akun @${user.username} sudah punya pengajuan sewa aktif. Satu akun hanya bisa memiliki satu pengajuan sewa.`,
      });
    }
    // Satu penyewa hanya boleh punya satu booking aktif. Identitas yang dicek
    // adalah email atau nomor WhatsApp yang dipakai saat booking.
    const existing = await findActiveBookingByContact({
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
    });
    if (existing) {
      return response.status(409).json({
        error:
          "Email atau nomor ini sudah punya pengajuan sewa aktif. Satu penyewa hanya bisa memiliki satu pengajuan sewa.",
      });
    }
    const room = await getRoom(roomId);
    if (!room || !room.available)
      return response
        .status(404)
        .json({ error: "Kamar ini sudah tidak tersedia." });

    // Kontak pengelola ikut dikembalikan supaya calon penyewa bisa langsung
    // menghubungi pemilik; ini memang informasi yang harus publik.
    const guestInfo = await getGuestInfo();
    // Kode akses sengaja belum dibuat di sini; kode diterbitkan saat
    // pengelola memverifikasi pembayaran (lihat updateBooking di store.js).
    const booking = await createBooking({
      userId: user.id,
      username: user.username,
      roomId: room.id,
      roomName: room.name,
      roomPrice: room.price,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      moveIn,
      months,
      note: note.trim(),
      termsAcceptedAt: new Date().toISOString(),
      status: "pending",
      paymentStatus: "unpaid",
      createdAt: new Date().toISOString(),
    });
    return response.status(201).json({
      id: booking.id,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
      roomName: booking.roomName,
      roomPrice: booking.roomPrice,
      moveIn: booking.moveIn,
      months: booking.months,
      owner: {
        name: guestInfo.ownerName,
        phone: guestInfo.ownerPhone,
      },
      checkinNote: guestInfo.checkinNote,
      message:
        "Pengajuan terkirim. Lakukan pembayaran transfer lalu unggah bukti di akunmu. Kode akses diberikan setelah pengelola memverifikasi pembayaran.",
    });
  } catch (error) {
    return next(error);
  }
});

app.post(
  "/api/bookings/:id/payment",
  bookingLimit,
  (request, response, next) => {
    express.raw({
      type: ["image/jpeg", "image/png", "image/webp"],
      limit: "5mb",
    })(request, response, (error) => {
      if (!error) return next();
      if (error.type === "entity.too.large") {
        return response
          .status(413)
          .json({ error: "Ukuran bukti pembayaran maksimal 5 MB." });
      }
      return next(error);
    });
  },
  async (request, response, next) => {
    try {
      const userId = verifyUserSession(readBearerToken(request));
      const user = userId ? await findUserById(userId) : null;
      if (!user) {
        return response
          .status(401)
          .json({ error: "Silakan masuk ke akunmu terlebih dahulu." });
      }
      const bookings = await listBookingsByUser(user.id);
      const booking = bookings.find((item) => item.id === request.params.id);
      if (!booking) {
        return response
          .status(404)
          .json({ error: "Pengajuan sewa tidak ditemukan di akunmu." });
      }
      if (booking.status !== "pending" || booking.paymentStatus === "paid") {
        return response.status(409).json({
          error:
            "Pembayaran pengajuan sewa ini sudah diverifikasi atau pengajuan tidak aktif.",
        });
      }
      if (!Buffer.isBuffer(request.body) || !request.body.length) {
        return response
          .status(415)
          .json({ error: "Kirim foto bukti JPG, PNG, atau WebP." });
      }
      const detected = detectImageType(request.body);
      if (!detected) {
        return response.status(415).json({
          error: "Isi file bukan foto JPG, PNG, atau WebP yang valid.",
        });
      }
      const filename = `payment-${Date.now()}-${randomBytes(8).toString("hex")}.${detected.ext}`;
      await writeFile(path.join(uploadsDirectory, filename), request.body);
      const updated = await attachBookingPayment(booking.id, {
        paymentProof: `/uploads/${filename}`,
        paymentUploadedAt: new Date().toISOString(),
        paymentStatus: "review",
      });
      return response.status(201).json({
        id: updated.id,
        status: updated.status,
        paymentStatus: updated.paymentStatus,
        paymentProof: updated.paymentProof,
        paymentUploadedAt: updated.paymentUploadedAt,
        message:
          "Bukti pembayaran terkirim. Pengelola akan memverifikasi pembayaranmu.",
      });
    } catch (error) {
      return next(error);
    }
  },
);

/* ---------- Info kost & pertanyaan ke pemilik ---------- */

app.get("/api/kost-info", async (_request, response, next) => {
  try {
    response.json(await getKostInfo());
  } catch (error) {
    next(error);
  }
});

const INQUIRY_TOPICS = [
  "Ketersediaan kamar",
  "Fasilitas",
  "Survei lokasi",
  "Peraturan & ketentuan",
  "Lainnya",
];

app.post("/api/inquiries", inquiryLimit, async (request, response, next) => {
  try {
    const userId = verifyUserSession(readBearerToken(request));
    const user = userId ? await findUserById(userId) : null;
    if (!user) {
      return response.status(401).json({
        error:
          "Silakan masuk atau daftar dulu untuk bertanya ke pemilik.",
      });
    }
    const { name, phone, email, topic, message } = request.body ?? {};
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.length > 80
    ) {
      return response
        .status(400)
        .json({ error: "Nama wajib diisi dengan benar." });
    }
    if (typeof phone !== "string" || !/^[0-9+() -]{8,20}$/.test(phone.trim())) {
      return response
        .status(400)
        .json({ error: "Nomor WhatsApp tidak valid." });
    }
    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return response.status(400).json({ error: "Alamat email tidak valid." });
    }
    if (typeof topic !== "string" || !INQUIRY_TOPICS.includes(topic)) {
      return response
        .status(400)
        .json({ error: "Topik pertanyaan tidak valid." });
    }
    if (
      typeof message !== "string" ||
      message.trim().length < 5 ||
      message.length > 500
    ) {
      return response.status(400).json({
        error: "Tulis pertanyaan minimal 5 karakter, maksimal 500.",
      });
    }
    const inquiry = await createInquiry({
      userId: user.id,
      username: user.username,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      topic,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    const guestInfo = await getGuestInfo();
    return response.status(201).json({
      id: inquiry.id,
      status: inquiry.status,
      owner: { name: guestInfo.ownerName, phone: guestInfo.ownerPhone },
      message:
        "Pertanyaan terkirim ke pemilik. Kamu akan dihubungi melalui WhatsApp atau email.",
    });
  } catch (error) {
    return next(error);
  }
});

/* ---------- Akses penghuni (Wi-Fi dll) ---------- */

app.get("/api/guest-info", async (_request, response, next) => {
  try {
    response.json(await getGuestInfo());
  } catch (error) {
    next(error);
  }
});

app.post("/api/guest-access", guestLimit, async (request, response, next) => {
  try {
    const { code } = request.body ?? {};
    if (typeof code !== "string" || code.trim().length < 4) {
      return response
        .status(400)
        .json({ error: "Kode pengajuan tidak valid." });
    }
    const access = await getGuestAccess(code.trim().toUpperCase());
    if (!access)
      return response
        .status(404)
        .json({ error: "Kode pengajuan tidak ditemukan." });
    if (!access.ok)
      return response.status(403).json({
        error:
          "Akses hunian terbuka setelah pembayaran diverifikasi pengelola.",
      });
    return response.json(access);
  } catch (error) {
    next(error);
  }
});

/* ---------- Laporan kendala dari penghuni ---------- */

const REPORT_CATEGORIES = [
  "AC",
  "Wi-Fi",
  "Listrik",
  "Air",
  "Furnitur",
  "Kebersihan",
  "Lainnya",
];

app.get("/api/reports", guestLimit, async (request, response, next) => {
  try {
    const code = String(request.query.code ?? "").trim().toUpperCase();
    if (code.length < 4) {
      return response.status(400).json({ error: "Kode pengajuan tidak valid." });
    }
    const access = await getGuestAccess(code);
    if (!access)
      return response
        .status(404)
        .json({ error: "Kode pengajuan tidak ditemukan." });
    if (!access.ok)
      return response.status(403).json({
        error: "Laporan terbuka setelah pembayaran diverifikasi pengelola.",
      });
    const reports = await listReports();
    return response.json(
      reports
        .filter((report) => report.code === code)
        .map((report) => ({
          id: report.id,
          category: report.category,
          message: report.message,
          status: report.status,
          reply: report.reply ?? "",
          repliedAt: report.repliedAt ?? null,
          createdAt: report.createdAt,
        })),
    );
  } catch (error) {
    next(error);
  }
});

app.post("/api/reports", guestLimit, async (request, response, next) => {
  try {
    const { code, category, message } = request.body ?? {};
    if (typeof code !== "string" || code.trim().length < 4) {
      return response.status(400).json({ error: "Kode pengajuan tidak valid." });
    }
    const normalized = code.trim().toUpperCase();
    const access = await getGuestAccess(normalized);
    if (!access)
      return response
        .status(404)
        .json({ error: "Kode pengajuan tidak ditemukan." });
    if (!access.ok)
      return response.status(403).json({
        error:
          "Laporan hanya bisa dikirim setelah pembayaran diverifikasi pengelola.",
      });
    if (typeof category !== "string" || !REPORT_CATEGORIES.includes(category)) {
      return response
        .status(400)
        .json({ error: "Kategori kendala tidak valid." });
    }
    if (
      typeof message !== "string" ||
      message.trim().length < 5 ||
      message.length > 500
    ) {
      return response.status(400).json({
        error: "Ceritakan kendalanya minimal 5 karakter, maksimal 500.",
      });
    }

    const report = await createReport({
      code: normalized,
      roomName: access.booking?.roomName ?? null,
      name: access.booking?.name ?? null,
      category,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    });
    return response.status(201).json({
      id: report.id,
      status: report.status,
      message: "Laporan terkirim ke pengelola. Terima kasih sudah memberi tahu.",
    });
  } catch (error) {
    return next(error);
  }
});

/* ---------- Admin: login dan sesi ---------- */

app.use("/api/admin", adminApiLimit);

app.post("/api/admin/login", adminLoginLimit, (request, response) => {
  if (!localLoginEnabled()) {
    return response.status(503).json({
      error: "Login admin belum aktif. Isi ADMIN_PASSWORD di Backend/.env.",
    });
  }
  const { email, password } = request.body ?? {};
  const expectedEmail = localAdminEmail();
  if (
    !expectedEmail ||
    typeof email !== "string" ||
    email.trim().toLowerCase() !== expectedEmail ||
    !checkLocalPassword(password)
  ) {
    return response
      .status(401)
      .json({ error: "Email atau password tidak sesuai." });
  }
  return response.json({ token: createLocalSession(), email: expectedEmail });
});

app.post("/api/admin/logout", (request, response) => {
  const match = request.get("Authorization")?.match(/^Bearer (.+)$/);
  if (match) dropLocalSession(match[1]);
  return response.status(204).end();
});

async function requireAdmin(request, response, next) {
  const allowedEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  const allowedUids = (process.env.ADMIN_FIREBASE_UIDS || "")
    .split(",")
    .map((uid) => uid.trim())
    .filter(Boolean);
  if (!allowedEmails.length && !allowedUids.length) {
    return response.status(503).json({
      error:
        "Akses admin belum aktif. Isi ADMIN_EMAILS atau ADMIN_FIREBASE_UIDS di Backend/.env.",
    });
  }
  const match = request.get("Authorization")?.match(/^Bearer (.+)$/);
  if (!match)
    return response
      .status(401)
      .json({ error: "Silakan masuk dengan akun admin." });
  if (verifyLocalSession(match[1])) {
    request.admin = { email: localAdminEmail(), local: true };
    return next();
  }
  // Token dari Firebase Authentication (frontend login dengan akun admin).
  const firebaseUser = await verifyFirebaseIdToken(match[1]);
  if (firebaseUser) {
    // Email saja tidak cukup: pendaftar Firebase bisa memakai email apa pun
    // tanpa memverifikasinya. Kalau UID admin didaftarkan, cocokkan UID;
    // kalau tidak, wajib email terverifikasi dan ada di ADMIN_EMAILS.
    const allowed = allowedUids.length
      ? Boolean(firebaseUser.uid) && allowedUids.includes(firebaseUser.uid)
      : allowedEmails.includes(firebaseUser.email) &&
        firebaseUser.emailVerified === true;
    if (!allowed) {
      return response.status(403).json({
        error: allowedUids.length
          ? "Akun Firebase ini bukan admin yang terdaftar."
          : "Akun admin harus memakai email terverifikasi. Verifikasi email di Firebase, atau daftarkan UID akun di ADMIN_FIREBASE_UIDS.",
      });
    }
    request.admin = firebaseUser;
    return next();
  }
  return response
    .status(401)
    .json({ error: "Sesi login tidak valid atau sudah berakhir." });
}

app.get(
  "/api/admin/bookings",
  requireAdmin,
  async (_request, response, next) => {
    try {
      response.json(await listBookings());
    } catch (error) {
      next(error);
    }
  },
);

app.patch(
  "/api/admin/bookings/:id",
  requireAdmin,
  async (request, response, next) => {
    try {
      const { status } = request.body ?? {};
      if (!["confirmed", "cancelled"].includes(status)) {
        return response
          .status(400)
          .json({ error: "Status pengajuan tidak valid." });
      }
      const booking = await updateBooking(request.params.id, status);
      if (!booking)
        return response
          .status(404)
          .json({ error: "Pengajuan sewa tidak ditemukan." });
      return response.json(booking);
    } catch (error) {
      return next(error);
    }
  },
);

app.get("/api/admin/rooms", requireAdmin, async (_request, response, next) => {
  try {
    response.json(await listRooms());
  } catch (error) {
    next(error);
  }
});

app.patch(
  "/api/admin/rooms/:id",
  requireAdmin,
  async (request, response, next) => {
    try {
      const body = request.body ?? {};
      const updates = {};
      if (Object.prototype.hasOwnProperty.call(body, "image")) {
        if (typeof body.image !== "string" || body.image.length > 2048) {
          return response.status(400).json({ error: "URL foto tidak valid." });
        }
        let parsedUrl;
        try {
          parsedUrl = new URL(body.image);
        } catch {
          return response
            .status(400)
            .json({ error: "Masukkan URL foto yang valid." });
        }
        if (parsedUrl.protocol !== "https:") {
          return response
            .status(400)
            .json({ error: "URL foto harus menggunakan HTTPS." });
        }
        updates.image = body.image;
      }
      if (Object.prototype.hasOwnProperty.call(body, "available")) {
        if (typeof body.available !== "boolean") {
          return response
            .status(400)
            .json({ error: "Status ketersediaan kamar tidak valid." });
        }
        updates.available = body.available;
      }
      if (!Object.keys(updates).length) {
        return response
          .status(400)
          .json({ error: "Tidak ada informasi kamar yang diperbarui." });
      }
      const room = await updateRoom(request.params.id, updates);
      if (!room)
        return response.status(404).json({ error: "Kamar tidak ditemukan." });
      return response.json(room);
    } catch (error) {
      return next(error);
    }
  },
);

function detectImageType(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg" };
  }
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { ext: "png" };
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { ext: "webp" };
  }
  return null;
}

app.post(
  "/api/admin/rooms/:id/image",
  requireAdmin,
  (request, response, next) => {
    express.raw({
      type: ["image/jpeg", "image/png", "image/webp"],
      limit: "5mb",
    })(request, response, (error) => {
      if (!error) return next();
      if (error.type === "entity.too.large") {
        return response
          .status(413)
          .json({ error: "Ukuran foto maksimal 5 MB." });
      }
      return next(error);
    });
  },
  async (request, response, next) => {
    try {
      const room = await getRoom(request.params.id);
      if (!room)
        return response.status(404).json({ error: "Kamar tidak ditemukan." });
      if (!Buffer.isBuffer(request.body) || !request.body.length) {
        return response
          .status(415)
          .json({ error: "Kirim file foto JPG, PNG, atau WebP." });
      }
      const detected = detectImageType(request.body);
      if (!detected) {
        return response.status(415).json({
          error: "Isi file bukan foto JPG, PNG, atau WebP yang valid.",
        });
      }
      const filename = `${Date.now()}-${randomBytes(8).toString("hex")}.${detected.ext}`;
      await writeFile(path.join(uploadsDirectory, filename), request.body);
      const updated = await updateRoom(room.id, {
        image: `/uploads/${filename}`,
      });
      return response.status(201).json(updated);
    } catch (error) {
      return next(error);
    }
  },
);

/* ---------- Endpoint admin: laporan, notifikasi ---------- */

app.get(
  "/api/admin/notifications",
  requireAdmin,
  async (_request, response, next) => {
    try {
      response.json(await getAdminNotifications());
    } catch (error) {
      next(error);
    }
  },
);

// Kontak pelapor diambil dari booking yang memakai kode laporan, supaya
// pengelola bisa membalas lewat WhatsApp atau email.
async function listReportsWithContact() {
  const [reports, bookings] = await Promise.all([listReports(), listBookings()]);
  return reports.map((report) => {
    const booking = bookings.find((item) => item.code === report.code);
    return {
      ...report,
      phone: booking?.phone ?? null,
      email: booking?.email ?? null,
    };
  });
}

app.get("/api/admin/reports", requireAdmin, async (_request, response, next) => {
  try {
    response.json(await listReportsWithContact());
  } catch (error) {
    next(error);
  }
});

app.patch(
  "/api/admin/reports/:id",
  requireAdmin,
  async (request, response, next) => {
    try {
      const { status, reply } = request.body ?? {};
      const updates = {};
      if (status !== undefined) {
        if (!["resolved", "ignored"].includes(status)) {
          return response.status(400).json({
            error: "Status laporan tidak valid.",
          });
        }
        updates.status = status;
      }
      if (reply !== undefined) {
        if (
          typeof reply !== "string" ||
          !reply.trim() ||
          reply.length > 500
        ) {
          return response.status(400).json({
            error: "Balasan wajib diisi, maksimal 500 karakter.",
          });
        }
        updates.reply = reply.trim();
        updates.repliedAt = new Date().toISOString();
        if (status === undefined) updates.status = "resolved";
      }
      if (!Object.keys(updates).length) {
        return response.status(400).json({ error: "Tidak ada perubahan." });
      }
      const report = await updateReport(request.params.id, updates);
      if (!report)
        return response
          .status(404)
          .json({ error: "Laporan tidak ditemukan." });
      const bookings = await listBookings();
      const booking = bookings.find((item) => item.code === report.code);
      return response.json({
        ...report,
        phone: booking?.phone ?? null,
        email: booking?.email ?? null,
      });
    } catch (error) {
      return next(error);
    }
  },
);

app.get(
  "/api/admin/inquiries",
  requireAdmin,
  async (_request, response, next) => {
    try {
      response.json(await listInquiries());
    } catch (error) {
      next(error);
    }
  },
);

app.patch(
  "/api/admin/inquiries/:id",
  requireAdmin,
  async (request, response, next) => {
    try {
      const { status, reply } = request.body ?? {};
      const updates = {};
      if (status !== undefined) {
        if (!["open", "answered"].includes(status)) {
          return response
            .status(400)
            .json({ error: "Status pertanyaan tidak valid." });
        }
        updates.status = status;
      }
      if (reply !== undefined) {
        if (
          typeof reply !== "string" ||
          !reply.trim() ||
          reply.length > 500
        ) {
          return response.status(400).json({
            error: "Balasan wajib diisi, maksimal 500 karakter.",
          });
        }
        updates.reply = reply.trim();
        updates.repliedAt = new Date().toISOString();
        if (status === undefined) updates.status = "answered";
      }
      if (!Object.keys(updates).length) {
        return response.status(400).json({ error: "Tidak ada perubahan." });
      }
      const inquiry = await updateInquiry(request.params.id, updates);
      if (!inquiry)
        return response
          .status(404)
          .json({ error: "Pertanyaan tidak ditemukan." });
      return response.json(inquiry);
    } catch (error) {
      return next(error);
    }
  },
);

app.get("/api/admin/kost-info", requireAdmin, async (_request, response, next) => {
  try {
    response.json(await getKostInfo());
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/kost-info", requireAdmin, async (request, response, next) => {
  try {
    const body = request.body ?? {};
    const updates = {};
    const fields = [
      ["address", 200],
      ["mapQuery", 200],
      ["parking", 500],
      ["facilityNotes", 1000],
      ["bankName", 80],
      ["bankAccount", 40],
      ["bankHolder", 80],
      ["paymentNote", 300],
    ];
    for (const [key, max] of fields) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        if (typeof body[key] !== "string" || body[key].length > max) {
          return response.status(400).json({
            error: `Isi ${key} tidak valid (maksimal ${max} karakter).`,
          });
        }
        updates[key] = body[key].trim();
      }
    }
    for (const key of ["rules", "applicationTerms"]) {
      if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
      if (
        !Array.isArray(body[key]) ||
        body[key].length > 12 ||
        body[key].some(
          (item) => typeof item !== "string" || item.trim().length === 0 || item.length > 300,
        )
      ) {
        return response.status(400).json({
          error: `${key} harus berupa daftar maksimal 12 baris, masing-masing 1–300 karakter.`,
        });
      }
      updates[key] = body[key].map((item) => item.trim());
    }
    if (!Object.keys(updates).length) {
      return response
        .status(400)
        .json({ error: "Tidak ada informasi yang diperbarui." });
    }
    return response.json(await updateKostInfo(updates));
  } catch (error) {
    return next(error);
  }
});

app.put("/api/admin/guest-info", requireAdmin, async (request, response, next) => {
  try {
    const body = request.body ?? {};
    const updates = {};
    const fields = [
      ["ownerName", 80],
      ["ownerPhone", 25],
      ["wifiSsid", 64],
      ["wifiPassword", 64],
      ["checkinNote", 300],
    ];
    for (const [key, max] of fields) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        if (typeof body[key] !== "string" || body[key].length > max) {
          return response
            .status(400)
            .json({ error: `Isi ${key} tidak valid (maksimal ${max} karakter).` });
        }
        updates[key] = body[key].trim();
      }
    }
    if (body.ownerPhone && !/^[0-9+() -]{8,25}$/.test(body.ownerPhone)) {
      return response
        .status(400)
        .json({ error: "Nomor telepon pengelola tidak valid." });
    }
    if (!Object.keys(updates).length) {
      return response
        .status(400)
        .json({ error: "Tidak ada informasi yang diperbarui." });
    }
    return response.json(await updateGuestInfo(updates));
  } catch (error) {
    return next(error);
  }
});

app.use((_request, response) => {
  response.status(404).json({ error: "Endpoint tidak ditemukan." });
});

app.use((error, _request, response, _next) => {
  if (error.code === "cors/origin") {
    return response.status(403).json({ error: error.message });
  }
  console.error(error);
  if (error.code === "room/unavailable") {
    return response.status(409).json({ error: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return response.status(400).json({ error: "Format JSON tidak valid." });
  }
  if (error.type === "entity.too.large") {
    return response
      .status(413)
      .json({ error: "Data yang dikirim terlalu besar." });
  }
  if (error.code === "cors/origin") {
    return response.status(403).json({ error: error.message });
  }
  return response
    .status(500)
    .json({ error: "Terjadi kendala pada server. Silakan coba kembali." });
});

export default app;
