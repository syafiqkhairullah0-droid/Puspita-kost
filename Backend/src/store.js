import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = process.env.PUPITA_DATA_DIR
  ? path.resolve(process.env.PUPITA_DATA_DIR)
  : path.resolve(moduleDirectory, "../data");
const dataFile = path.join(dataDirectory, "store.json");
export const uploadsDirectory = path.join(dataDirectory, "uploads");

const initialRooms = [
  {
    id: "kamar-01",
    name: "Kamar 1",
    type: "Kamar single",
    price: 900000,
    area: 18,
    floor: 1,
    available: true,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar hangat dengan pencahayaan alami, pas untuk ruang istirahat yang tenang setelah hari yang panjang.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-02",
    name: "Kamar 2",
    type: "Kamar single",
    price: 900000,
    area: 22,
    floor: 1,
    available: true,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
    description: "Sudut favorit dengan jendela lebar dan ruang lebih lega untuk bersantai atau bekerja dari rumah.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-03",
    name: "Kamar 3",
    type: "Studio",
    price: 900000,
    area: 28,
    floor: 1,
    available: true,
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
    description: "Hunian studio yang rapi dengan area duduk pribadi dan semua kebutuhan dalam jangkauan.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
      "Pantry",
    ],
  },
  {
    id: "kamar-04",
    name: "Kamar 4",
    type: "Kamar single",
    price: 900000,
    area: 16,
    floor: 1,
    available: true,
    image: "https://images.unsplash.com/photo-1617104678098-de229db51175?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar nyaman yang menghadap taman kecil, cocok untuk kamu yang menyukai suasana lebih teduh.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi bersama",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-05",
    name: "Kamar 5",
    type: "Kamar double",
    price: 900000,
    area: 20,
    floor: 1,
    available: true,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85",
    description: "Pilihan hemat dengan kamar ber-AC dan akses mudah ke area bersama penghuni.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi bersama",
      "Lemari pakaian",
    ],
  },
  {
    id: "kamar-06",
    name: "Kamar 6",
    type: "Kamar single",
    price: 900000,
    area: 19,
    floor: 2,
    available: true,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar dengan cahaya sore yang hangat dan suasana yang tenang untuk beristirahat.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-07",
    name: "Kamar 7",
    type: "Kamar single",
    price: 900000,
    area: 18,
    floor: 2,
    available: true,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar terang dengan tata ruang efisien, nyaman untuk istirahat maupun bekerja.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-08",
    name: "Kamar 8",
    type: "Kamar double",
    price: 900000,
    area: 24,
    floor: 2,
    available: true,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
    description: "Ruang lega dengan sirkulasi udara baik, pas untuk penghuni yang butuh privasi lebih.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-09",
    name: "Kamar 9",
    type: "Studio",
    price: 900000,
    area: 30,
    floor: 2,
    available: true,
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
    description: "Hunian studio yang rapi dengan area duduk pribadi dan semua kebutuhan dalam jangkauan.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
      "Pantry",
    ],
  },
  {
    id: "kamar-10",
    name: "Kamar 10",
    type: "Kamar single",
    price: 900000,
    area: 17,
    floor: 2,
    available: true,
    image: "https://images.unsplash.com/photo-1617104678098-de229db51175?auto=format&fit=crop&w=1200&q=85",
    description: "Sudut favorit dengan jendela lebar dan ruang lebih lega untuk bersantai atau bekerja dari rumah.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-11",
    name: "Kamar 11",
    type: "Kamar single",
    price: 900000,
    area: 20,
    floor: 3,
    available: true,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar hangat dengan pencahayaan alami, pas untuk ruang istirahat yang tenang setelah hari yang panjang.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-12",
    name: "Kamar 12",
    type: "Kamar double",
    price: 900000,
    area: 26,
    floor: 3,
    available: true,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar nyaman yang menghadap taman kecil, cocok untuk kamu yang menyukai suasana lebih teduh.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-13",
    name: "Kamar 13",
    type: "Kamar single",
    price: 900000,
    area: 18,
    floor: 3,
    available: true,
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar terang dengan tata ruang efisien, nyaman untuk istirahat maupun bekerja.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
    ],
  },
  {
    id: "kamar-14",
    name: "Kamar 14",
    type: "Studio",
    price: 900000,
    area: 29,
    floor: 3,
    available: true,
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
    description: "Hunian studio yang rapi dengan area duduk pribadi dan semua kebutuhan dalam jangkauan.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Lemari pakaian",
      "Meja kerja",
      "Pantry",
    ],
  },
  {
    id: "kamar-15",
    name: "Kamar 15",
    type: "Kamar single",
    price: 900000,
    area: 21,
    floor: 3,
    available: true,
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85",
    description: "Kamar dengan cahaya sore yang hangat dan suasana yang tenang untuk beristirahat.",
    facilities: [
      "AC",
      "Wi-Fi",
      "Kamar mandi dalam",
      "Meja kerja",
    ],
  },
];

/**
 * Info pengelola + akses penghuni (Wi-Fi dll).
 *
 * Sengaja satu sumber saja supaya pengelola cukup ubah di satu tempat.
 * Nomor telepon pengelola bersifat publik (dipakai calon penyewa),
 * sedangkan Wi-Fi hanya dikirim ke pemegang kode booking yang sudah
 * dikonfirmasi — lihat getGuestAccess() di bawah.
 */
const initialGuestInfo = {
  ownerName: "Pengelola Puspita-Kost",
  ownerPhone: "081234567890",
  wifiSsid: "Puspita-Kost",
  wifiPassword: "puspita2026",
  checkinNote:
    "Datang ke posko pengelola untuk serah terima kunci. Jam layanan 08.00–20.00.",
};

const initialKostInfo = {
  address: "Puspita Kost",
  mapQuery: "Puspita Kost",
  parking:
    "Parkir motor tersedia di halaman depan. Parkir mobil terbatas dan mengikuti ketersediaan.",
  facilityNotes:
    "Wi-Fi aktif 24 jam dan air bersih tersedia setiap hari. Listrik serta kebersihan area bersama sudah termasuk; fasilitas lain mengikuti ketentuan pengelola.",
  bankName: "BCA",
  bankAccount: "1234567890",
  bankHolder: "Pengelola Puspita-Kost",
  paymentNote:
    "Transfer sesuai total sewa, lalu unggah bukti pembayaran di akun penghuni.",
  rules: [
    "Penghuni wajib menunjukkan KTP saat check-in.",
    "Tamu hanya boleh berkunjung sampai pukul 22.00 dan tidak menginap.",
    "Dilarang merokok di dalam kamar.",
    "Jaga kebersihan, ketenangan, dan kenyamanan bersama.",
    "Sewa dibayar di awal periode sesuai kesepakatan.",
    "Kerusakan akibat kelalaian penghuni menjadi tanggung jawab penghuni.",
  ],
  applicationTerms: [
    "Pengajuan sewa diisi dengan data yang benar dan bisa dihubungi.",
    "Setelah mengajukan sewa, lakukan pembayaran transfer lalu unggah bukti pembayaran di akun penghuni.",
    "Pengelola memverifikasi pembayaran; kode akses penghuni terbit setelah pembayaran terverifikasi.",
    "Serah terima kunci dilakukan dengan menunjukkan kode pengajuan dan membawa KTP.",
    "Pembatalan setelah pembayaran mohon diberitahukan minimal 3 hari sebelumnya.",
  ],
};

let cachedState;
let persistQueue = Promise.resolve();

export async function initializeStore() {
  try {
    await mkdir(dataDirectory, { recursive: true });
    await mkdir(uploadsDirectory, { recursive: true });
  } catch (error) {
    error.message = `Folder data tidak bisa ditulis (${dataDirectory}). Gunakan host dengan disk persisten atau isi PUPITA_DATA_DIR. Penyebab: ${error.message}`;
    throw error;
  }
  try {
    const saved = JSON.parse(await readFile(dataFile, "utf8"));
    cachedState = {
      rooms: saved.rooms ?? [...initialRooms],
      users: saved.users ?? [],
      bookings: saved.bookings ?? [],
      reports: saved.reports ?? [],
      inquiries: saved.inquiries ?? [],
      guestInfo: { ...initialGuestInfo, ...(saved.guestInfo ?? {}) },
      kostInfo: { ...initialKostInfo, ...(saved.kostInfo ?? {}) },
    };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    cachedState = {
      rooms: [...initialRooms],
      users: [],
      bookings: [],
      reports: [],
      inquiries: [],
      guestInfo: { ...initialGuestInfo },
      kostInfo: { ...initialKostInfo },
    };
    await persistLocalState();
  }
}

async function persistLocalState() {
  const snapshot = JSON.stringify(cachedState, null, 2);
  persistQueue = persistQueue.then(() => writeFile(dataFile, snapshot, "utf8"));
  await persistQueue;
}

export async function listRooms() {
  return cachedState.rooms;
}

export async function getRoom(id) {
  return cachedState.rooms.find((room) => room.id === id) ?? null;
}

export async function updateRoom(id, updates) {
  const index = cachedState.rooms.findIndex((room) => room.id === id);
  if (index < 0) return null;
  cachedState.rooms[index] = { ...cachedState.rooms[index], ...updates };
  await persistLocalState();
  return cachedState.rooms[index];
}

export async function createBooking(booking) {
  const record = { id: randomUUID(), ...booking };
  cachedState.bookings.unshift(record);
  await persistLocalState();
  return record;
}

export async function listBookings() {
  return cachedState.bookings;
}

/**
 * Cari booking aktif berdasarkan email atau nomor telepon.
 * Dipakai untuk menolak booking ganda: satu penyewa hanya boleh
 * memiliki satu booking yang masih berjalan (pending/confirmed).
 */
export async function findActiveBookingByContact({ email, phone }) {
  const normalizeEmail = (value) => (value ?? "").trim().toLowerCase();
  const normalizePhone = (value) => (value ?? "").replace(/[^0-9]/g, "");
  const targetEmail = normalizeEmail(email);
  const targetPhone = normalizePhone(phone);
  return (
    cachedState.bookings.find((item) => {
      if (!["pending", "confirmed"].includes(item.status)) return false;
      if (targetEmail && normalizeEmail(item.email) === targetEmail) return true;
      if (targetPhone && normalizePhone(item.phone) === targetPhone) return true;
      return false;
    }) ?? null
  );
}

export async function updateBooking(id, status) {
  const booking = cachedState.bookings.find((item) => item.id === id);
  if (!booking) return null;
  const room = cachedState.rooms.find((item) => item.id === booking.roomId);
  if (
    status === "confirmed" &&
    booking.status !== "confirmed" &&
    room &&
    !room.available
  ) {
    const error = new Error(
      "Kamar sudah terisi dan tidak bisa dikonfirmasi untuk pengajuan lain.",
    );
    error.code = "room/unavailable";
    throw error;
  }
  // Kode booking adalah kunci akses fasilitas penghuni, jadi baru
  // diterbitkan saat pengajuan dikonfirmasi pengelola.
  if (status === "confirmed" && !booking.code) {
    booking.code = `PK-${randomBytes(4).toString("hex").toUpperCase()}`;
    booking.codeIssuedAt = new Date().toISOString();
  }
  const wasConfirmed = booking.status === "confirmed";
  booking.status = status;
  if (status === "confirmed") {
    if (booking.paymentStatus !== "paid") {
      booking.paymentStatus = "paid";
      booking.paidAt = new Date().toISOString();
    }
    if (room) room.available = false;
  }
  // Booking yang dibatalkan membebaskan kamarnya lagi, sehingga pengajuan
  // itu bisa dikonfirmasi ulang bila kamar belum diambil penyewa lain.
  if (status === "cancelled" && wasConfirmed && room) room.available = true;
  await persistLocalState();
  return booking;
}

/** Simpan bukti transfer yang diunggah calon penyewa. */
export async function attachBookingPayment(id, updates) {
  const booking = cachedState.bookings.find((item) => item.id === id);
  if (!booking) return null;
  Object.assign(booking, updates);
  await persistLocalState();
  return booking;
}

/* ---------- Akun penghuni ---------- */

export async function createUser(user) {
  const record = { id: randomUUID(), ...user };
  cachedState.users.push(record);
  await persistLocalState();
  return record;
}

export async function findUserByUsername(username) {
  const target = (username ?? "").trim().toLowerCase();
  if (!target) return null;
  return cachedState.users.find((item) => item.username === target) ?? null;
}

export async function findUserById(id) {
  return cachedState.users.find((item) => item.id === id) ?? null;
}

/**
 * Akun sosial (Google/Facebook) diidentifikasi lewat UID Firebase.
 * Email hanya dipakai untuk menautkan akun lama bila email provider
 * sudah terverifikasi — mencegah pengambilalihan akun lewat email palsu.
 */
export async function provisionSocialUser({ uid, email, verified, provider }) {
  const existing = cachedState.users.find((item) => item.firebaseUid === uid);
  if (existing) return existing;

  const target = (email ?? "").trim().toLowerCase();
  if (!target) {
    const error = new Error(
      "Akun sosial ini tidak membagikan email. Izinkan akses email lalu coba lagi.",
    );
    error.code = "user/no-email";
    throw error;
  }

  if (verified) {
    const byEmail = cachedState.users.find(
      (item) => (item.email ?? "").toLowerCase() === target,
    );
    if (byEmail) {
      if (byEmail.firebaseUid && byEmail.firebaseUid !== uid) {
        const error = new Error(
          "Email ini sudah terhubung dengan metode login sosial lain. Masuk memakai metode sebelumnya.",
        );
        error.code = "user/email-linked";
        throw error;
      }
      byEmail.firebaseUid = uid;
      byEmail.provider = byEmail.provider ?? provider;
      byEmail.providerEmailVerified = true;
      await persistLocalState();
      return byEmail;
    }
  }

  const record = {
    id: randomUUID(),
    username: allocateUsername(usernameFromEmail(target)),
    email: target,
    firebaseUid: uid,
    provider,
    providerEmailVerified: verified === true,
    createdAt: new Date().toISOString(),
  };
  cachedState.users.push(record);
  await persistLocalState();
  return record;
}

function usernameFromEmail(email) {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "")
    .slice(0, 14);
  return base.length >= 3 ? base : "penghuni";
}

function allocateUsername(base) {
  const taken = new Set(cachedState.users.map((item) => item.username));
  if (!taken.has(base)) return base;
  for (let attempt = 2; attempt < 100; attempt += 1) {
    const suffix = String(attempt);
    const candidate = `${base.slice(0, 20 - suffix.length)}${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
  return `${base.slice(0, 11)}-${randomBytes(4).toString("hex")}`;
}

export async function findActiveBookingByUser(userId) {
  return (
    cachedState.bookings.find(
      (item) =>
        item.userId === userId &&
        ["pending", "confirmed"].includes(item.status),
    ) ?? null
  );
}

export async function listBookingsByUser(userId) {
  return cachedState.bookings.filter((item) => item.userId === userId);
}

/* ---------- Akses penghuni ---------- */

export async function getGuestInfo() {
  const { wifiPassword, ...publicInfo } = cachedState.guestInfo;
  return { ...publicInfo, hasWifi: Boolean(wifiPassword) };
}

export async function updateGuestInfo(updates) {
  cachedState.guestInfo = { ...cachedState.guestInfo, ...updates };
  await persistLocalState();
  const { wifiPassword, ...publicInfo } = cachedState.guestInfo;
  return { ...publicInfo, hasWifi: Boolean(wifiPassword) };
}

/* ---------- Info kost (publik) ---------- */

export async function getKostInfo() {
  return cachedState.kostInfo;
}

export async function updateKostInfo(updates) {
  cachedState.kostInfo = { ...cachedState.kostInfo, ...updates };
  await persistLocalState();
  return cachedState.kostInfo;
}

/**
 * Akses Wi-Fi hanya untuk booking yang sudah dikonfirmasi.
 * Kode booking = satu-satunya bukti menyewa, jadi password tidak bocor
 * ke publik lewat /api/rooms.
 */
export async function getGuestAccess(code) {
  const booking = cachedState.bookings.find((item) => item.code === code);
  if (!booking) return null;
  if (booking.status !== "confirmed")
    return { ok: false, reason: "pending" };
  const { wifiSsid, wifiPassword, checkinNote, ownerName, ownerPhone } =
    cachedState.guestInfo;
  return {
    ok: true,
    booking: {
      code: booking.code,
      roomName: booking.roomName,
      name: booking.name,
      moveIn: booking.moveIn,
      months: booking.months,
    },
    wifi: { ssid: wifiSsid, password: wifiPassword },
    checkinNote,
    owner: { name: ownerName, phone: ownerPhone },
  };
}

/* ---------- Laporan kendala ---------- */

export async function listReports() {
  return cachedState.reports;
}

export async function createReport(report) {
  const record = { id: randomUUID(), status: "open", ...report };
  cachedState.reports.unshift(record);
  await persistLocalState();
  return record;
}

export async function updateReport(id, updates) {
  const report = cachedState.reports.find((item) => item.id === id);
  if (!report) return null;
  Object.assign(report, updates);
  await persistLocalState();
  return report;
}

/* ---------- Pertanyaan ke pemilik ---------- */

export async function createInquiry(inquiry) {
  const record = { id: randomUUID(), status: "open", ...inquiry };
  cachedState.inquiries.unshift(record);
  await persistLocalState();
  return record;
}

export async function listInquiries() {
  return cachedState.inquiries;
}

export async function updateInquiry(id, updates) {
  const inquiry = cachedState.inquiries.find((item) => item.id === id);
  if (!inquiry) return null;
  Object.assign(inquiry, updates);
  await persistLocalState();
  return inquiry;
}

/** Ringkasan untuk badge notifikasi di panel admin. */
export async function getAdminNotifications() {
  return {
    newBookings: cachedState.bookings.filter(
      (item) => item.status === "pending",
    ).length,
    pendingPayments: cachedState.bookings.filter(
      (item) => item.status === "pending" && item.paymentStatus === "review",
    ).length,
    openReports: cachedState.reports.filter(
      (item) => item.status === "open",
    ).length,
    openInquiries: cachedState.inquiries.filter(
      (item) => item.status === "open",
    ).length,
  };
}