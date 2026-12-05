// Mode demo: seluruh API disimulasikan di browser dan data disimpan di
// localStorage, sehingga situs bisa dibuka tanpa backend maupun Firebase.
const rawDemoFlag = String(import.meta.env.VITE_DEMO_MODE ?? "").toLowerCase();
export const DEMO_MODE = rawDemoFlag === "true" || rawDemoFlag === "1";

export const DEMO_ADMIN_EMAIL = "admin@puspita-kost.demo";
export const DEMO_ADMIN_PASSWORD = "demo123";
export const DEMO_GUEST_USERNAME = "penghuni.demo";
export const DEMO_GUEST_PASSWORD = "demo1234";
export const DEMO_ACCESS_CODE = "PK-DEMO1234";

const STORAGE_KEY = "pupita_demo_state_v2";
const ADMIN_TOKEN = "demo-admin-token";
const DEMO_OWNER = {
  ownerName: "Pengelola Puspita-Kost",
  ownerPhone: "081234567890",
  wifiSsid: "Puspita-Kost",
  wifiPassword: "puspita-demo-2026",
  checkinNote:
    "Check-in pukul 14.00–18.00. Tunjukkan kode pengajuan dan KTP kepada pengelola.",
};

const proofImage = (label) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480" viewBox="0 0 720 480"><rect width="720" height="480" fill="#eef3fa"/><rect x="26" y="26" width="668" height="428" rx="20" fill="#ffffff" stroke="#d7e1ee" stroke-width="2" stroke-dasharray="10 8"/><text x="360" y="222" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#33465f">${label}</text><text x="360" y="262" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#8593a8">Data contoh mode demo</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const baseFacilities = ["AC", "Wi-Fi", "Kamar mandi dalam", "Lemari pakaian", "Meja kerja"];

const seedState = () => ({
  rooms: [
    {
      id: "kamar-01",
      name: "Kamar 1",
      type: "Kamar single",
      price: 900000,
      area: 18,
      floor: 1,
      available: true,
      image: null,
      description:
        "Kamar hangat dengan pencahayaan alami, pas untuk ruang istirahat yang tenang setelah hari yang panjang.",
      facilities: baseFacilities,
    },
    {
      id: "kamar-02",
      name: "Kamar 2",
      type: "Kamar single",
      price: 900000,
      area: 22,
      floor: 1,
      available: true,
      image: null,
      description:
        "Sudut favorit dengan jendela lebar dan ruang lebih lega untuk bersantai atau bekerja dari rumah.",
      facilities: baseFacilities,
    },
    {
      id: "kamar-03",
      name: "Kamar 3",
      type: "Studio",
      price: 900000,
      area: 28,
      floor: 1,
      available: false,
      image: null,
      description:
        "Hunian studio yang rapi dengan area duduk pribadi dan semua kebutuhan dalam jangkauan.",
      facilities: [...baseFacilities, "Pantry"],
    },
    {
      id: "kamar-04",
      name: "Kamar 4",
      type: "Kamar single",
      price: 900000,
      area: 16,
      floor: 2,
      available: true,
      image: null,
      description:
        "Kamar nyaman yang menghadap taman kecil, cocok untuk kamu yang menyukai suasana lebih teduh.",
      facilities: baseFacilities,
    },
    {
      id: "kamar-05",
      name: "Kamar 5",
      type: "Kamar double",
      price: 900000,
      area: 20,
      floor: 2,
      available: true,
      image: null,
      description:
        "Pilihan hemat dengan kamar ber-AC dan akses mudah ke area bersama penghuni.",
      facilities: ["AC", "Wi-Fi", "Kamar mandi bersama", "Lemari pakaian"],
    },
    {
      id: "kamar-06",
      name: "Kamar 6",
      type: "Kamar single",
      price: 900000,
      area: 19,
      floor: 2,
      available: true,
      image: null,
      description:
        "Kamar dengan cahaya sore yang hangat dan suasana yang tenang untuk beristirahat.",
      facilities: ["AC", "Wi-Fi", "Kamar mandi dalam", "Meja kerja"],
    },
  ],
  users: [
    {
      id: "u-demo",
      username: DEMO_GUEST_USERNAME,
      name: "Penghuni Demo",
      email: "penghuni.demo@email.com",
      phone: "0812 0000 0000",
      password: DEMO_GUEST_PASSWORD,
    },
    {
      id: "u-rina",
      username: "rina.k",
      name: "Rina Kartika",
      email: "rina.kartika@email.com",
      phone: "0812 3456 7890",
      password: DEMO_GUEST_PASSWORD,
    },
    {
      id: "u-dimas",
      username: "dimas",
      name: "Dimas Pratama",
      email: "dimas.pratama@email.com",
      phone: "0813 8877 2211",
      password: DEMO_GUEST_PASSWORD,
    },
    {
      id: "u-salsa",
      username: "salsa.p",
      name: "Salsabila Putri",
      email: "salsabila@email.com",
      phone: "0857 1122 3344",
      password: DEMO_GUEST_PASSWORD,
    },
    {
      id: "u-bagas",
      username: "bagas",
      name: "Bagas Wicaksono",
      email: "bagas.w@email.com",
      phone: "0821 4455 6677",
      password: DEMO_GUEST_PASSWORD,
    },
  ],
  sessions: {},
  bookings: [
    {
      id: "b1",
      userId: "u-rina",
      username: "rina.k",
      name: "Rina Kartika",
      phone: "0812 3456 7890",
      email: "rina.kartika@email.com",
      roomId: "kamar-01",
      roomName: "Kamar 1",
      roomPrice: 900000,
      moveIn: "2026-12-10",
      months: 6,
      note: "Mohon kamar dekat jendela.",
      status: "pending",
      paymentStatus: "review",
      paymentProof: proofImage("Bukti transfer (contoh)"),
      paymentUploadedAt: "2026-12-04T09:20:00.000Z",
      paidAt: null,
      code: null,
      createdAt: "2026-12-03T09:15:00.000Z",
      termsAcceptedAt: "2026-12-03T09:15:00.000Z",
    },
    {
      id: "b2",
      userId: "u-dimas",
      username: "dimas",
      name: "Dimas Pratama",
      phone: "0813 8877 2211",
      email: "dimas.pratama@email.com",
      roomId: "kamar-03",
      roomName: "Kamar 3",
      roomPrice: 900000,
      moveIn: "2026-12-01",
      months: 12,
      note: "",
      status: "confirmed",
      paymentStatus: "paid",
      paymentProof: proofImage("Bukti transfer (contoh)"),
      paymentUploadedAt: "2026-11-26T10:10:00.000Z",
      paidAt: "2026-11-27T08:00:00.000Z",
      code: DEMO_ACCESS_CODE,
      createdAt: "2026-11-24T11:40:00.000Z",
      termsAcceptedAt: "2026-11-24T11:40:00.000Z",
    },
    {
      id: "b3",
      userId: "u-salsa",
      username: "salsa.p",
      name: "Salsabila Putri",
      phone: "0857 1122 3344",
      email: "salsabila@email.com",
      roomId: "kamar-05",
      roomName: "Kamar 5",
      roomPrice: 900000,
      moveIn: "2026-12-15",
      months: 3,
      note: "",
      status: "pending",
      paymentStatus: "unpaid",
      paymentProof: null,
      paymentUploadedAt: null,
      paidAt: null,
      code: null,
      createdAt: "2026-12-02T08:05:00.000Z",
      termsAcceptedAt: "2026-12-02T08:05:00.000Z",
    },
    {
      id: "b4",
      userId: "u-bagas",
      username: "bagas",
      name: "Bagas Wicaksono",
      phone: "0821 4455 6677",
      email: "bagas.w@email.com",
      roomId: "kamar-02",
      roomName: "Kamar 2",
      roomPrice: 900000,
      moveIn: "2026-11-20",
      months: 6,
      note: "Dibatalkan karena pindah tugas.",
      status: "cancelled",
      paymentStatus: "paid",
      paymentProof: proofImage("Bukti transfer (contoh)"),
      paymentUploadedAt: "2026-11-13T09:00:00.000Z",
      paidAt: "2026-11-14T09:00:00.000Z",
      code: "PK-DEMO7788",
      createdAt: "2026-11-12T14:20:00.000Z",
      termsAcceptedAt: "2026-11-12T14:20:00.000Z",
    },
  ],
  reports: [
    {
      id: "rep1",
      category: "AC",
      roomName: "Kamar 3",
      message: "AC mengeluarkan bunyi kasar sejak tadi malam dan dinginnya berkurang.",
      status: "open",
      name: "Dimas Pratama",
      phone: "0813 8877 2211",
      email: "dimas.pratama@email.com",
      code: DEMO_ACCESS_CODE,
      reply: "",
      createdAt: "2026-12-04T07:30:00.000Z",
    },
    {
      id: "rep2",
      category: "Wi-Fi",
      roomName: "Kamar 3",
      message: "Koneksi Wi-Fi putus-putus di malam hari, terutama setelah pukul 21.00.",
      status: "resolved",
      name: "Dimas Pratama",
      phone: "0813 8877 2211",
      email: "dimas.pratama@email.com",
      code: DEMO_ACCESS_CODE,
      reply: "Router bersama sudah direset dan sinyal kembali normal.",
      createdAt: "2026-11-28T21:10:00.000Z",
    },
  ],
  inquiries: [
    {
      id: "q1",
      topic: "Harga sewa",
      name: "Alya Rahma",
      message: "Apakah harga sewa sudah termasuk listrik, air, dan Wi-Fi?",
      status: "open",
      phone: "0819 2233 4455",
      email: "alya.rahma@email.com",
      username: "alya.r",
      reply: "",
      createdAt: "2026-12-04T10:25:00.000Z",
    },
    {
      id: "q2",
      topic: "Parkir motor",
      name: "Fajar Nugroho",
      message: "Apakah tersedia parkir untuk dua motor?",
      status: "answered",
      phone: "0856 7788 9900",
      email: "fajar.n@email.com",
      username: "fajar",
      reply: "Tersedia, area parkir di halaman depan.",
      createdAt: "2026-12-01T16:45:00.000Z",
    },
  ],
  kostInfo: {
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
  },
  guestInfo: { ...DEMO_OWNER },
});

let state = null;
let installed = false;

const loadState = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed && Array.isArray(parsed.rooms) && Array.isArray(parsed.bookings)) {
        return { ...seedState(), ...parsed };
      }
    }
  } catch {
    // Data demo yang rusak cukup diganti data contoh baru.
  }
  return seedState();
};

const saveState = () => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh (mis. unggahan besar) tidak boleh menghentikan demo.
  }
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const fail = (status, error) => json({ error }, status);

const getId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const makeCode = () => {
  const bytes = new Uint8Array(4);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  return `PK-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
};

const readJson = (init) => {
  if (typeof init?.body !== "string" || !init.body) return {};
  try {
    return JSON.parse(init.body);
  } catch {
    return {};
  }
};

const readHeader = (init, name) => {
  const headers = init?.headers;
  if (!headers) return "";
  if (typeof headers.get === "function") return headers.get(name) || "";
  const key = Object.keys(headers).find(
    (candidate) => candidate.toLowerCase() === name.toLowerCase(),
  );
  return key ? String(headers[key] ?? "") : "";
};

const bearer = (init) => {
  const value = readHeader(init, "Authorization");
  return value.startsWith("Bearer ") ? value.slice(7) : "";
};

const isAdmin = (init) => bearer(init) === ADMIN_TOKEN;

const publicUser = (user) =>
  user
    ? {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        phone: user.phone,
      }
    : null;

const currentUser = (init) => {
  const token = bearer(init);
  const userId = state.sessions[token];
  return state.users.find((user) => user.id === userId) || null;
};

const owner = () => ({
  name: state.guestInfo.ownerName,
  phone: state.guestInfo.ownerPhone,
});

const confirmedBooking = (code) =>
  state.bookings.find(
    (booking) => booking.code === code && booking.status === "confirmed",
  ) || null;

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Berkas gagal dibaca."));
    reader.readAsDataURL(blob);
  });

const accountBooking = (booking) => ({
  ...booking,
  wifi:
    booking.status === "confirmed"
      ? {
          ssid: state.guestInfo.wifiSsid,
          password: state.guestInfo.wifiPassword,
        }
      : null,
  checkinNote: booking.status === "confirmed" ? state.guestInfo.checkinNote : "",
});

async function handleRequest(apiPath, search, method, init) {
  if (method === "GET" && apiPath === "/rooms") {
    return json(state.rooms);
  }

  if (method === "GET" && apiPath === "/kost-info") {
    return json(state.kostInfo);
  }

  if (method === "GET" && apiPath === "/guest-info") {
    return json({
      ownerName: state.guestInfo.ownerName,
      ownerPhone: state.guestInfo.ownerPhone,
      checkinNote: state.guestInfo.checkinNote,
    });
  }

  if (method === "POST" && apiPath === "/auth/register") {
    const body = readJson(init);
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^[a-z0-9._-]{3,20}$/i.test(username))
      return fail(400, "Username harus 3–20 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.");
    if (password.length < 8)
      return fail(400, "Password minimal 8 karakter.");
    if (state.users.some((user) => user.username === username))
      return fail(409, "Username sudah dipakai. Pilih yang lain.");
    const user = {
      id: getId("u"),
      username,
      name: username,
      email: `${username}@email.com`,
      phone: "",
      password,
    };
    const token = getId("session");
    state.users.push(user);
    state.sessions[token] = user.id;
    saveState();
    return json({ token, user: publicUser(user) }, 201);
  }

  if (method === "POST" && apiPath === "/auth/login") {
    const body = readJson(init);
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const user = state.users.find(
      (candidate) =>
        candidate.username === username && candidate.password === password,
    );
    if (!user) return fail(401, "Username atau password tidak sesuai.");
    const token = getId("session");
    state.sessions[token] = user.id;
    saveState();
    return json({ token, user: publicUser(user) });
  }

  if (method === "POST" && apiPath === "/auth/firebase") {
    return fail(503, "Login Google/Facebook tidak aktif pada mode demo.");
  }

  if (method === "POST" && apiPath === "/auth/logout") {
    const token = bearer(init);
    delete state.sessions[token];
    saveState();
    return json({ ok: true });
  }

  if (method === "GET" && apiPath === "/auth/me") {
    const user = currentUser(init);
    if (!user) return fail(401, "Sesi akun berakhir. Silakan masuk lagi.");
    return json({
      user: publicUser(user),
      bookings: state.bookings
        .filter((booking) => booking.userId === user.id)
        .map(accountBooking),
      inquiries: state.inquiries.filter(
        (inquiry) => inquiry.userId === user.id,
      ),
    });
  }

  if (method === "POST" && apiPath === "/bookings") {
    const user = currentUser(init);
    if (!user) return fail(401, "Silakan masuk atau daftar dulu untuk mengajukan sewa.");
    const body = readJson(init);
    if (!body.agreeTerms)
      return fail(400, "Setujui ketentuan pengajuan sewa terlebih dahulu.");
    const active = state.bookings.find(
      (booking) =>
        booking.userId === user.id &&
        (booking.status === "pending" || booking.status === "confirmed"),
    );
    if (active)
      return fail(409, "Akun ini sudah punya pengajuan sewa aktif. Satu akun hanya bisa memiliki satu pengajuan sewa.");
    const room = state.rooms.find((item) => item.id === body.roomId);
    if (!room || !room.available)
      return fail(404, "Kamar ini sudah tidak tersedia.");
    const months = Number(body.months);
    const booking = {
      id: getId("b"),
      userId: user.id,
      username: user.username,
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim().toLowerCase(),
      roomId: room.id,
      roomName: room.name,
      roomPrice: room.price,
      moveIn: body.moveIn,
      months,
      note: String(body.note || "").trim(),
      status: "pending",
      paymentStatus: "unpaid",
      paymentProof: null,
      paymentUploadedAt: null,
      paidAt: null,
      code: null,
      createdAt: new Date().toISOString(),
      termsAcceptedAt: new Date().toISOString(),
    };
    state.bookings.unshift(booking);
    saveState();
    return json(
      {
        id: booking.id,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        roomName: booking.roomName,
        roomPrice: booking.roomPrice,
        moveIn: booking.moveIn,
        months: booking.months,
        owner: owner(),
        checkinNote: state.guestInfo.checkinNote,
        message:
          "Pengajuan terkirim. Lakukan pembayaran transfer lalu unggah bukti di akunmu. Kode akses diberikan setelah pengelola memverifikasi pembayaran.",
      },
      201,
    );
  }

  const paymentMatch = apiPath.match(/^\/bookings\/([^/]+)\/payment$/);
  if (method === "POST" && paymentMatch) {
    const user = currentUser(init);
    if (!user) return fail(401, "Sesi akun berakhir. Silakan masuk lagi.");
    const booking = state.bookings.find(
      (item) => item.id === paymentMatch[1] && item.userId === user.id,
    );
    if (!booking) return fail(404, "Pengajuan sewa tidak ditemukan di akunmu.");
    if (booking.paymentStatus === "paid")
      return fail(409, "Pembayaran pengajuan sewa ini sudah diverifikasi.");
    const body = init?.body;
    if (!(body instanceof Blob) || !body.size)
      return fail(400, "Pilih foto bukti pembayaran dulu.");
    const dataUrl = await blobToDataUrl(body);
    booking.paymentProof = dataUrl;
    booking.paymentStatus = "review";
    booking.paymentUploadedAt = new Date().toISOString();
    saveState();
    return json({
      paymentStatus: booking.paymentStatus,
      paymentProof: booking.paymentProof,
      paymentUploadedAt: booking.paymentUploadedAt,
    });
  }

  if (method === "POST" && apiPath === "/inquiries") {
    const user = currentUser(init);
    if (!user) return fail(401, "Sesi akun berakhir. Silakan masuk lagi.");
    const body = readJson(init);
    const inquiry = {
      id: getId("q"),
      userId: user.id,
      username: user.username,
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      topic: body.topic,
      message: String(body.message || "").trim(),
      status: "open",
      reply: "",
      createdAt: new Date().toISOString(),
    };
    state.inquiries.unshift(inquiry);
    saveState();
    return json(
      {
        id: inquiry.id,
        status: inquiry.status,
        owner: owner(),
        message:
          "Pertanyaan terkirim ke pemilik. Kamu akan dihubungi melalui WhatsApp atau email.",
      },
      201,
    );
  }

  if (method === "POST" && apiPath === "/guest-access") {
    const body = readJson(init);
    const code = String(body.code || "").trim().toUpperCase();
    const booking = confirmedBooking(code);
    if (!booking)
      return fail(404, "Kode pengajuan tidak ditemukan atau belum dikonfirmasi.");
    return json({
      ok: true,
      booking: {
        code: booking.code,
        name: booking.name,
        roomName: booking.roomName,
        moveIn: booking.moveIn,
        months: booking.months,
      },
      wifi: {
        ssid: state.guestInfo.wifiSsid,
        password: state.guestInfo.wifiPassword,
      },
      checkinNote: state.guestInfo.checkinNote,
      owner: owner(),
    });
  }

  if (method === "GET" && apiPath === "/reports") {
    const code = String(search.get("code") || "").trim().toUpperCase();
    if (!confirmedBooking(code)) return fail(404, "Kode pengajuan tidak ditemukan.");
    return json(state.reports.filter((report) => report.code === code));
  }

  if (method === "POST" && apiPath === "/reports") {
    const body = readJson(init);
    const code = String(body.code || "").trim().toUpperCase();
    const booking = confirmedBooking(code);
    if (!booking) return fail(404, "Kode pengajuan tidak valid.");
    const report = {
      id: getId("rep"),
      category: body.category,
      roomName: booking.roomName,
      message: String(body.message || "").trim(),
      status: "open",
      name: booking.name,
      phone: booking.phone,
      email: booking.email,
      code,
      reply: "",
      createdAt: new Date().toISOString(),
    };
    state.reports.unshift(report);
    saveState();
    return json(
      { id: report.id, status: report.status, message: "Laporan terkirim ke pengelola." },
      201,
    );
  }

  if (method === "POST" && apiPath === "/admin/login") {
    const body = readJson(init);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (email !== DEMO_ADMIN_EMAIL || password !== DEMO_ADMIN_PASSWORD)
      return fail(
        401,
        `Mode demo: gunakan ${DEMO_ADMIN_EMAIL} dan password ${DEMO_ADMIN_PASSWORD}.`,
      );
    return json({ token: ADMIN_TOKEN, email: DEMO_ADMIN_EMAIL });
  }

  if (apiPath.startsWith("/admin/")) {
    if (!isAdmin(init))
      return fail(401, "Sesi admin berakhir. Silakan masuk lagi.");
  }

  if (method === "POST" && apiPath === "/admin/logout") {
    return json({ ok: true });
  }

  if (method === "GET" && apiPath === "/admin/notifications") {
    return json({
      newBookings: state.bookings.filter((item) => item.status === "pending").length,
      pendingPayments: state.bookings.filter(
        (item) => item.status === "pending" && item.paymentStatus === "review",
      ).length,
      openReports: state.reports.filter((item) => item.status === "open").length,
      openInquiries: state.inquiries.filter((item) => item.status === "open").length,
    });
  }

  if (method === "GET" && apiPath === "/admin/bookings") {
    return json(state.bookings);
  }

  const adminBookingMatch = apiPath.match(/^\/admin\/bookings\/([^/]+)$/);
  if (method === "PATCH" && adminBookingMatch) {
    const booking = state.bookings.find((item) => item.id === adminBookingMatch[1]);
    if (!booking) return fail(404, "Pengajuan sewa tidak ditemukan.");
    const status = readJson(init).status;
    if (status !== "confirmed" && status !== "cancelled")
      return fail(400, "Status pengajuan tidak valid.");
    if (status === "confirmed") {
      const room = state.rooms.find((item) => item.id === booking.roomId);
      if (!room) return fail(404, "Kamar pengajuan ini tidak ditemukan.");
      const occupied = state.bookings.find(
        (item) =>
          item.id !== booking.id &&
          item.roomId === booking.roomId &&
          item.status === "confirmed",
      );
      if (occupied)
        return fail(409, "Kamar ini sudah dipakai pengajuan sewa lain.");
      booking.status = "confirmed";
      booking.paymentStatus = "paid";
      booking.paidAt = new Date().toISOString();
      booking.code = booking.code || makeCode();
      room.available = false;
    } else {
      const wasConfirmed = booking.status === "confirmed";
      booking.status = "cancelled";
      if (wasConfirmed) {
        const room = state.rooms.find((item) => item.id === booking.roomId);
        const stillOccupied = state.bookings.find(
          (item) =>
            item.id !== booking.id &&
            item.roomId === booking.roomId &&
            item.status === "confirmed",
        );
        if (room && !stillOccupied) room.available = true;
      }
    }
    saveState();
    return json(booking);
  }

  if (method === "GET" && apiPath === "/admin/rooms") {
    return json(state.rooms);
  }

  const adminRoomMatch = apiPath.match(/^\/admin\/rooms\/([^/]+)$/);
  if (method === "PATCH" && adminRoomMatch) {
    const room = state.rooms.find((item) => item.id === adminRoomMatch[1]);
    if (!room) return fail(404, "Kamar tidak ditemukan.");
    const body = readJson(init);
    if (typeof body.available === "boolean") room.available = body.available;
    if (typeof body.image === "string") {
      if (body.image && !/^https:\/\//.test(body.image))
        return fail(400, "URL foto harus menggunakan HTTPS.");
      room.image = body.image || null;
    }
    saveState();
    return json(room);
  }

  const adminRoomImageMatch = apiPath.match(/^\/admin\/rooms\/([^/]+)\/image$/);
  if (method === "POST" && adminRoomImageMatch) {
    const room = state.rooms.find((item) => item.id === adminRoomImageMatch[1]);
    if (!room) return fail(404, "Kamar tidak ditemukan.");
    const body = init?.body;
    if (!(body instanceof Blob) || !body.size)
      return fail(400, "Pilih foto kamar terlebih dahulu.");
    room.image = await blobToDataUrl(body);
    saveState();
    return json(room);
  }

  if (method === "GET" && apiPath === "/admin/reports") {
    return json(state.reports);
  }

  const adminReportMatch = apiPath.match(/^\/admin\/reports\/([^/]+)$/);
  if (method === "PATCH" && adminReportMatch) {
    const report = state.reports.find((item) => item.id === adminReportMatch[1]);
    if (!report) return fail(404, "Laporan tidak ditemukan.");
    const body = readJson(init);
    if (typeof body.reply === "string" && body.reply.trim()) {
      report.reply = body.reply.trim();
      report.repliedAt = new Date().toISOString();
      report.status = "resolved";
    } else if (["open", "resolved", "ignored"].includes(body.status)) {
      report.status = body.status;
    } else {
      return fail(400, "Status laporan tidak valid.");
    }
    saveState();
    return json(report);
  }

  if (method === "GET" && apiPath === "/admin/inquiries") {
    return json(state.inquiries);
  }

  const adminInquiryMatch = apiPath.match(/^\/admin\/inquiries\/([^/]+)$/);
  if (method === "PATCH" && adminInquiryMatch) {
    const inquiry = state.inquiries.find((item) => item.id === adminInquiryMatch[1]);
    if (!inquiry) return fail(404, "Pertanyaan tidak ditemukan.");
    const body = readJson(init);
    if (typeof body.reply === "string" && body.reply.trim()) {
      inquiry.reply = body.reply.trim();
      inquiry.repliedAt = new Date().toISOString();
      inquiry.status = "answered";
    } else if (["open", "answered"].includes(body.status)) {
      inquiry.status = body.status;
    } else {
      return fail(400, "Status pertanyaan tidak valid.");
    }
    saveState();
    return json(inquiry);
  }

  if (method === "GET" && apiPath === "/admin/kost-info") {
    return json(state.kostInfo);
  }

  if (method === "PUT" && apiPath === "/admin/kost-info") {
    const body = readJson(init);
    state.kostInfo = {
      ...state.kostInfo,
      ...body,
      rules: Array.isArray(body.rules) ? body.rules : state.kostInfo.rules,
      applicationTerms: Array.isArray(body.applicationTerms)
        ? body.applicationTerms
        : state.kostInfo.applicationTerms,
    };
    saveState();
    return json(state.kostInfo);
  }

  if (method === "PUT" && apiPath === "/admin/guest-info") {
    const body = readJson(init);
    state.guestInfo = { ...state.guestInfo, ...body };
    saveState();
    return json(state.guestInfo);
  }

  return fail(404, "Endpoint demo tidak ditemukan.");
}

function installDemoApi() {
  if (!DEMO_MODE || installed || typeof window === "undefined") return;
  installed = true;
  state = loadState();
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input?.url || "";
    let parsed;
    try {
      parsed = new URL(url, window.location.href);
    } catch {
      return originalFetch(input, init);
    }
    if (!parsed.pathname.startsWith("/api")) {
      return originalFetch(input, init);
    }
    let apiPath = parsed.pathname;
    if (apiPath === "/api") apiPath = "/";
    else {
      const marker = apiPath.indexOf("/api/");
      if (marker >= 0) apiPath = apiPath.slice(marker + 4);
    }
    const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    try {
      return await handleRequest(apiPath, parsed.searchParams, method, init);
    } catch (error) {
      return fail(500, error?.message || "Terjadi kesalahan pada mode demo.");
    }
  };
}

export function resetDemoData() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem("pupita_user_token");
    window.localStorage.removeItem("pupita_admin_session");
  } catch {
    // Abaikan bila penyimpanan browser tidak tersedia.
  }
  window.location.reload();
}

if (DEMO_MODE && typeof window !== "undefined") installDemoApi();
