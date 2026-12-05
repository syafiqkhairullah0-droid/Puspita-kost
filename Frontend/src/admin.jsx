import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  ChevronRight,
  Eye,
  EyeOff,
  House,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { firebaseAuth, firebaseReady } from "./firebase-client.js";
import DemoBanner from "./demo-banner.jsx";
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  DEMO_MODE,
} from "./demo.js";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "/api";
const BASE_URL = import.meta.env.BASE_URL;
const resolveImageUrl = (value) =>
  value && value.startsWith("/uploads/") ? `${API_URL}${value}` : value;
// Foto kamar dari tautan luar tidak ditampilkan; unggahan pengelola tetap tampil.
const roomPhotoUrl = (value) => {
  const resolved = resolveImageUrl(value);
  return resolved && !/^(https?:)?\/\//i.test(resolved) ? resolved : "";
};
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const formatPrice = (value) => new Intl.NumberFormat("id-ID").format(value);
const whatsappNumber = (phone) => {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
};

const bookingStatusLabels = {
  pending: "Menunggu",
  confirmed: "Dikonfirmasi",
  cancelled: "Dibatalkan",
};
const bookingLabel = (booking) =>
  booking.status === "pending" && booking.paymentStatus === "review"
    ? "Menunggu verifikasi"
    : (bookingStatusLabels[booking.status] ?? booking.status);
const bookingPill = (booking) =>
  booking.status === "pending" && booking.paymentStatus === "review"
    ? "pending"
    : booking.status;
const reportStatusLabels = {
  open: "Terbuka",
  resolved: "Selesai",
  ignored: "Diabaikan",
};

function AdminApp() {
  const [adminEmail, setAdminEmail] = useState(
    DEMO_MODE ? DEMO_ADMIN_EMAIL : "",
  );
  const [adminPassword, setAdminPassword] = useState(
    DEMO_MODE ? DEMO_ADMIN_PASSWORD : "",
  );
  const [adminError, setAdminError] = useState("");
  const [adminUser, setAdminUser] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [adminToken, setAdminToken] = useState("");
  const [adminRestoring, setAdminRestoring] = useState(true);
  const [adminBookings, setAdminBookings] = useState([]);
  const [adminRooms, setAdminRooms] = useState([]);
  const [adminTab, setAdminTab] = useState("overview");
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminReports, setAdminReports] = useState([]);
  const [reportDrafts, setReportDrafts] = useState({});
  const [inquiryDrafts, setInquiryDrafts] = useState({});
  const [adminInquiries, setAdminInquiries] = useState([]);
  const [kostDraft, setKostDraft] = useState({
    address: "",
    mapQuery: "",
    parking: "",
    facilityNotes: "",
    bankName: "",
    bankAccount: "",
    bankHolder: "",
    paymentNote: "",
    rulesText: "",
    termsText: "",
  });
  const [kostSaving, setKostSaving] = useState(false);
  const [kostSaved, setKostSaved] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookingQuery, setBookingQuery] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [uploadingRoomId, setUploadingRoomId] = useState("");

  const activeAdminToken = async (fallback = "") => {
    if (firebaseReady) {
      const user = firebaseAuth().currentUser;
      if (user) return user.getIdToken();
    }
    return fallback || adminToken;
  };

  const adminFetch = async (path, options = {}) => {
    const token = await activeAdminToken();
    return fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    });
  };

  const loadAdminData = async (token = "") => {
    setAdminLoading(true);
    try {
      const activeToken = await activeAdminToken(token);
      const headers = { Authorization: `Bearer ${activeToken}` };
      const [bookingResponse, roomResponse, reportResponse] =
        await Promise.all([
          fetch(`${API_URL}/admin/bookings`, { headers }),
          fetch(`${API_URL}/admin/rooms`, { headers }),
          fetch(`${API_URL}/admin/reports`, { headers }),
        ]);
      const [inquiryResponse, kostInfoResponse] = await Promise.all([
        fetch(`${API_URL}/admin/inquiries`, { headers }),
        fetch(`${API_URL}/admin/kost-info`, { headers }),
      ]);
      const bookingsData = await bookingResponse.json();
      const roomsData = await roomResponse.json();
      if (bookingResponse.status === 401) {
        if (firebaseReady) signOut(firebaseAuth()).catch(() => {});
        window.localStorage.removeItem("pupita_admin_session");
        setAdminToken("");
        setAdminUser("");
        setAdminError("Sesi admin berakhir. Silakan masuk lagi.");
        return;
      }
      if (bookingResponse.status === 403) {
        if (firebaseReady) signOut(firebaseAuth()).catch(() => {});
        window.localStorage.removeItem("pupita_admin_session");
        setAdminToken("");
        setAdminUser("");
        setAdminError(
          bookingsData.error ||
            "Akun ini tidak memiliki akses admin. Hubungi pengelola.",
        );
        return;
      }
      if (!bookingResponse.ok)
        throw new Error(
          bookingsData.error || "Data pengajuan sewa gagal dimuat.",
        );
      if (!roomResponse.ok)
        throw new Error(roomsData.error || "Data kamar gagal dimuat.");
      setAdminBookings(bookingsData);
      setAdminRooms(roomsData);
      if (reportResponse.ok) {
        const data = await reportResponse.json();
        if (Array.isArray(data)) setAdminReports(data);
      }
      if (inquiryResponse.ok) {
        const data = await inquiryResponse.json();
        if (Array.isArray(data)) setAdminInquiries(data);
      }
      if (kostInfoResponse.ok) {
        const data = await kostInfoResponse.json();
        setKostDraft({
          address: data.address ?? "",
          mapQuery: data.mapQuery ?? "",
          parking: data.parking ?? "",
          facilityNotes: data.facilityNotes ?? "",
          bankName: data.bankName ?? "",
          bankAccount: data.bankAccount ?? "",
          bankHolder: data.bankHolder ?? "",
          paymentNote: data.paymentNote ?? "",
          rulesText: (data.rules ?? []).join("\n"),
          termsText: (data.applicationTerms ?? []).join("\n"),
        });
      }
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  };

  // Admin tetap masuk saat halaman di-refresh. Firebase menyimpan sesinya
  // sendiri; token lokal disimpan sebagai cadangan bila Firebase tidak aktif.
  // Sesi baru berakhir saat admin menekan Keluar atau token tidak berlaku.
  useEffect(() => {
    let cancelled = false;
    let resolved = false;
    let stored = null;
    try {
      stored = JSON.parse(
        window.localStorage.getItem("pupita_admin_session") || "null",
      );
    } catch {
      stored = null;
    }

    const finish = async (token, email) => {
      if (resolved || !token) return;
      resolved = true;
      try {
        const response = await fetch(`${API_URL}/admin/notifications`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          if (response.status === 403 && !cancelled) {
            const data = await response.json().catch(() => ({}));
            setAdminError(
              data.error ||
                "Akun ini tidak memiliki akses admin. Hubungi pengelola.",
            );
          }
          throw new Error("invalid");
        }
        if (cancelled) return;
        setAdminToken(token);
        setAdminUser(email ?? "");
        await loadAdminData(token);
      } catch {
        if (!cancelled) {
          window.localStorage.removeItem("pupita_admin_session");
        }
      } finally {
        if (!cancelled) setAdminRestoring(false);
      }
    };

    if (firebaseReady) {
      const unsubscribe = onAuthStateChanged(firebaseAuth(), async (user) => {
        if (resolved) return;
        if (user) {
          try {
            const token = await user.getIdToken();
            await finish(token, user.email);
          } catch {
            resolved = true;
            if (!cancelled) setAdminRestoring(false);
          }
          return;
        }
        resolved = true;
        window.localStorage.removeItem("pupita_admin_session");
        if (!cancelled) setAdminRestoring(false);
      });
      return () => {
        cancelled = true;
        unsubscribe();
      };
    }

    if (stored?.token) {
      finish(stored.token, stored.email);
      return () => {
        cancelled = true;
      };
    }
    setAdminRestoring(false);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginAdmin = async (event) => {
    event.preventDefault();
    setAdminError("");
    setLoginLoading(true);
    try {
      // 1) Login ke Firebase Authentication; ID token-nya dipakai memanggil API.
      if (firebaseReady) {
        try {
          const credential = await signInWithEmailAndPassword(
            firebaseAuth(),
            adminEmail.trim(),
            adminPassword,
          );
          const token = await credential.user.getIdToken();
          setAdminToken(token);
          setAdminUser(credential.user.email ?? adminEmail.trim());
          setAdminPassword("");
          await loadAdminData(token);
          return;
        } catch (error) {
          const messages = {
            "auth/invalid-credential": "Email atau password tidak sesuai.",
            "auth/invalid-login-credentials":
              "Email atau password tidak sesuai.",
            "auth/user-disabled": "Akun admin ini dinonaktifkan.",
            "auth/too-many-requests":
              "Terlalu banyak percobaan login. Tunggu beberapa menit lalu coba lagi.",
            "auth/network-request-failed":
              "Koneksi ke Firebase gagal. Periksa internet kamu.",
          };
          setAdminError(
            messages[error.code] || error.message || "Login gagal.",
          );
          return;
        }
      }
      // 2) Fallback: password lokal di backend (kalau VITE_FIREBASE_* kosong).
      try {
        const response = await fetch(`${API_URL}/admin/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: adminEmail.trim(),
            password: adminPassword,
          }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          setAdminError(data.error || "Email atau password tidak sesuai.");
          return;
        }
        window.localStorage.setItem(
          "pupita_admin_session",
          JSON.stringify({ token: data.token, email: data.email ?? "" }),
        );
        setAdminToken(data.token);
        setAdminUser(data.email ?? adminEmail.trim());
        setAdminPassword("");
        await loadAdminData(data.token);
      } catch {
        setAdminError(
          "Server belum berjalan. Jalankan backend di port 4000, lalu coba lagi.",
        );
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const updateBookingStatus = async (id, status) => {
    setAdminError("");
    try {
      const response = await adminFetch(
        `/admin/bookings/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(
          data.error || "Status pengajuan sewa gagal diperbarui.",
        );
      setAdminBookings((current) =>
        current.map((booking) => (booking.id === id ? data : booking)),
      );
      if (status === "confirmed") {
        setAdminRooms((current) =>
          current.map((room) =>
            room.id === data.roomId ? { ...room, available: false } : room,
          ),
        );
      } else if (
        status === "cancelled" &&
        adminBookings.find((booking) => booking.id === id)?.status ===
          "confirmed"
      ) {
        setAdminRooms((current) =>
          current.map((room) =>
            room.id === data.roomId ? { ...room, available: true } : room,
          ),
        );
      }
    } catch (error) {
      setAdminError(error.message);
    }
  };

  const uploadRoomImage = async (id, file) => {
    setAdminError("");
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setAdminError("Foto harus berformat JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setAdminError("Ukuran foto maksimal 5 MB.");
      return;
    }
    setUploadingRoomId(id);
    try {
      const response = await adminFetch(
        `/admin/rooms/${encodeURIComponent(id)}/image`,
        {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.error || "Foto kamar gagal diunggah.");
      setAdminRooms((current) =>
        current.map((room) => (room.id === id ? data : room)),
      );
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setUploadingRoomId("");
    }
  };

  const updateRoomAvailability = async (room) => {
    setAdminError("");
    try {
      const response = await adminFetch(
        `/admin/rooms/${encodeURIComponent(room.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ available: !room.available }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Ketersediaan kamar gagal diperbarui.");
      setAdminRooms((current) =>
        current.map((item) => (item.id === room.id ? data : item)),
      );
    } catch (error) {
      setAdminError(error.message);
    }
  };

  const updateReportStatus = async (id, status) => {
    setAdminError("");
    try {
      const response = await adminFetch(
        `/admin/reports/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Laporan gagal diperbarui.");
      setAdminReports((current) =>
        current.map((item) => (item.id === id ? data : item)),
      );
    } catch (error) {
      setAdminError(error.message);
    }
  };

  const saveReportReply = async (report) => {
    setAdminError("");
    const reply = (reportDrafts[report.id] ?? "").trim();
    if (!reply) {
      setAdminError("Tulis balasan untuk penghuni terlebih dahulu.");
      return;
    }
    try {
      const response = await adminFetch(
        `/admin/reports/${encodeURIComponent(report.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reply }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Balasan laporan gagal disimpan.");
      setAdminReports((current) =>
        current.map((item) => (item.id === report.id ? data : item)),
      );
      setReportDrafts((current) => ({ ...current, [report.id]: "" }));
    } catch (error) {
      setAdminError(error.message);
    }
  };

  const saveInquiryReply = async (inquiry) => {
    setAdminError("");
    const reply = (inquiryDrafts[inquiry.id] ?? "").trim();
    if (!reply) {
      setAdminError("Tulis balasan untuk calon penyewa terlebih dahulu.");
      return;
    }
    try {
      const response = await adminFetch(
        `/admin/inquiries/${encodeURIComponent(inquiry.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reply }),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Balasan pertanyaan gagal disimpan.");
      setAdminInquiries((current) =>
        current.map((item) => (item.id === inquiry.id ? data : item)),
      );
      setInquiryDrafts((current) => ({ ...current, [inquiry.id]: "" }));
    } catch (error) {
      setAdminError(error.message);
    }
  };

  const saveKostInfo = async (event) => {
    event.preventDefault();
    setAdminError("");
    setKostSaved("");
    setKostSaving(true);
    const toList = (value) =>
      value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    try {
      const response = await adminFetch("/admin/kost-info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: kostDraft.address.trim(),
          mapQuery: kostDraft.mapQuery.trim(),
          parking: kostDraft.parking.trim(),
          facilityNotes: kostDraft.facilityNotes.trim(),
          bankName: kostDraft.bankName.trim(),
          bankAccount: kostDraft.bankAccount.trim(),
          bankHolder: kostDraft.bankHolder.trim(),
          paymentNote: kostDraft.paymentNote.trim(),
          rules: toList(kostDraft.rulesText),
          applicationTerms: toList(kostDraft.termsText),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(data.error || "Info kost gagal disimpan.");
      setKostSaved("Info kost tersimpan dan langsung tampil di situs.");
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setKostSaving(false);
    }
  };

  const logoutAdmin = async () => {
    if (firebaseReady) {
      try {
        await signOut(firebaseAuth());
      } catch {
        // Gagal sign-out di klien tidak menghalangi pembersihan state.
      }
    }
    try {
      await adminFetch("/admin/logout", {
        method: "POST",
      });
    } catch {
      // Sesi di backend dibuang saat kedaluwarsa; kegagalan di sini tidak penting.
    }
    window.localStorage.removeItem("pupita_admin_session");
    setAdminToken("");
    setAdminUser("");
    setAdminBookings([]);
    setAdminRooms([]);
    setAdminReports([]);
    setAdminPassword("");
    setAdminError("");
  };

  const pendingBookings = adminBookings.filter(
    (item) => item.status === "pending",
  ).length;
  const pendingPayments = adminBookings.filter(
    (item) => item.status === "pending" && item.paymentStatus === "review",
  ).length;
  const openReports = adminReports.filter(
    (item) => item.status === "open",
  ).length;
  const openInquiries = adminInquiries.filter(
    (item) => item.status === "open",
  ).length;
  const availableRooms = adminRooms.filter((room) => room.available).length;
  const occupiedRooms = adminRooms.length - availableRooms;
  const attentionTotal =
    pendingBookings + pendingPayments + openReports + openInquiries;

  const selectTab = (id) => {
    setAdminTab(id);
    setSidebarOpen(false);
  };

  const menuItems = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    {
      id: "bookings",
      label: "Pengajuan Sewa",
      icon: CalendarCheck,
      count: adminBookings.length,
      badge: pendingBookings,
    },
    {
      id: "rooms",
      label: "Kamar",
      icon: BedDouble,
      count: adminRooms.length,
    },
    {
      id: "reports",
      label: "Laporan",
      icon: Wrench,
      count: adminReports.length,
      badge: openReports,
    },
    {
      id: "inquiries",
      label: "Pertanyaan",
      icon: MessageCircle,
      count: adminInquiries.length,
      badge: openInquiries,
    },
    {
      id: "kostinfo",
      label: "Info Kost",
      icon: MapPin,
    },
  ];
  const sectionMeta = {
    overview: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Ringkasan",
      subtitle: "Gambaran cepat kondisi kos dan aktivitas terbaru.",
    },
    bookings: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Pengajuan Sewa",
      subtitle: "Konfirmasi atau batalkan pengajuan calon penyewa.",
    },
    rooms: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Kelola Kamar",
      subtitle: "Atur foto dan ketersediaan setiap kamar.",
    },
    reports: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Laporan Kendala",
      subtitle: "Tindak lanjuti laporan dari penghuni.",
    },
    inquiries: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Tanya Pemilik",
      subtitle: "Pertanyaan calon penyewa yang masuk dari situs.",
    },
    kostinfo: {
      kicker: "PUSPITA-KOST · ADMIN",
      title: "Info Kost",
      subtitle:
        "Atur peta lokasi, parkir, rekening pembayaran, peraturan, dan ketentuan sewa.",
    },
  };
  const currentSection = sectionMeta[adminTab] ?? sectionMeta.overview;
  const bookingStatusFilters = [
    { value: "all", label: "Semua" },
    { value: "pending", label: "Menunggu" },
    { value: "confirmed", label: "Dikonfirmasi" },
    { value: "cancelled", label: "Dibatalkan" },
  ];
  const normalizedQuery = bookingQuery.trim().toLowerCase();
  const filteredBookings = adminBookings.filter((booking) => {
    const matchesStatus =
      bookingStatusFilter === "all" || booking.status === bookingStatusFilter;
    const matchesText =
      !normalizedQuery ||
      `${booking.name} ${booking.roomName} ${booking.code ?? ""} ${booking.email}`
        .toLowerCase()
        .includes(normalizedQuery);
    return matchesStatus && matchesText;
  });
  const recentBookings = adminBookings.slice(0, 3);

  return (
    <div className={`admin-page ${adminToken ? "admin-page-app" : ""}`}>
      <DemoBanner context="admin" />
      {adminRestoring ? (
        <>
          <header className="admin-page-header">
            <a className="brand" href={BASE_URL} aria-label="Puspita-Kost, halaman utama">
              <span className="brand-mark">
                <House size={18} strokeWidth={2.2} />
              </span>
              <span>
                PUSPITA<span className="brand-light">-KOST</span>
              </span>
            </a>
            <nav className="admin-page-nav">
              <a className="nav-login" href={BASE_URL}>
                <House size={16} /> <span>Lihat situs</span>
              </a>
            </nav>
          </header>
          <main className="admin-panel admin-panel-narrow">
            <div className="admin-login">
              <span className="admin-key">
                <ShieldCheck size={21} />
              </span>
              <div className="eyebrow">
                <span className="eyebrow-dot" /> AREA TERBATAS
              </div>
              <h2 className="admin-title">
                Memulihkan
                <br />
                <em>sesi.</em>
              </h2>
              <p className="restore-note" role="status">
                <RefreshCw size={15} className="spin" /> Memeriksa sesi login
                admin…
              </p>
            </div>
          </main>
          <p className="admin-page-note">
            <ShieldCheck size={13} /> Panel admin Puspita-Kost — terpisah dari
            situs pelanggan.
          </p>
        </>
      ) : !adminToken ? (
        <>
          <header className="admin-page-header">
            <a className="brand" href={BASE_URL} aria-label="Puspita-Kost, halaman utama">
              <span className="brand-mark">
                <House size={18} strokeWidth={2.2} />
              </span>
              <span>
                PUSPITA<span className="brand-light">-KOST</span>
              </span>
            </a>
            <nav className="admin-page-nav">
              <a className="nav-login" href={BASE_URL}>
                <House size={16} /> <span>Lihat situs</span>
              </a>
            </nav>
          </header>
          <main className="admin-panel admin-panel-narrow">
            <div className="admin-login">
            <span className="admin-key">
              <KeyRound size={21} />
            </span>
            <div className="eyebrow">
              <span className="eyebrow-dot" /> AREA TERBATAS
            </div>
            <h2 className="admin-title">
              Selamat datang
              <br />
              <em>kembali.</em>
            </h2>
            <p>Masuk dengan akun admin resmi Puspita-Kost.</p>
            {DEMO_MODE && (
              <p className="demo-login-note">
                Mode demo aktif — email dan password sudah terisi otomatis.
                Tekan Masuk untuk membuka panel.
              </p>
            )}
            <form onSubmit={loginAdmin}>
              <label>
                Email
                <input
                  required
                  type="email"
                  autoComplete="username"
                  value={adminEmail}
                  onChange={(event) => setAdminEmail(event.target.value)}
                  placeholder="nama@perusahaan.com"
                />
              </label>
              <label>
                Password
                <span className="admin-input-wrap">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={adminPassword}
                    onChange={(event) => setAdminPassword(event.target.value)}
                    placeholder="Masukkan password"
                  />
                  <button
                    type="button"
                    className="admin-eye"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
              {adminError && (
                <p className="form-error" role="alert">
                  {adminError}
                </p>
              )}
              <button
                className="button button-dark full-button"
                type="submit"
                disabled={loginLoading}
              >
                {loginLoading ? "Memeriksa akun…" : "Masuk ke dashboard"}
                {loginLoading ? (
                  <RefreshCw size={16} className="spin" />
                ) : (
                  <ArrowRight size={16} />
                )}
              </button>
            </form>
            <small className="admin-security">
              <ShieldCheck size={14} /> Login admin dengan akun terdaftar.
            </small>
          </div>
          </main>
          <p className="admin-page-note">
            <ShieldCheck size={13} /> Panel admin Puspita-Kost — terpisah dari
            situs pelanggan.
          </p>
        </>
      ) : (
        <div className="admin-shell">
          {sidebarOpen && (
            <div
              className="admin-sidebar-backdrop"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          <aside className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`}>
            <div className="admin-sidebar-brand">
              <a className="brand" href={BASE_URL} aria-label="Puspita-Kost">
                <span className="brand-mark">
                  <House size={17} strokeWidth={2.2} />
                </span>
                <span>
                  PUSPITA<span className="brand-light">-KOST</span>
                </span>
              </a>
              <button
                className="admin-sidebar-close"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup menu"
              >
                <X size={17} />
              </button>
            </div>
            <nav className="admin-nav" aria-label="Menu admin">
              <span className="admin-nav-eyebrow">MENU UTAMA</span>
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`admin-nav-item ${adminTab === item.id ? "is-active" : ""}`}
                    onClick={() => selectTab(item.id)}
                    aria-current={adminTab === item.id ? "page" : undefined}
                  >
                    <Icon size={17} />
                    <span className="admin-nav-label">{item.label}</span>
                    {item.badge > 0 ? (
                      <span className="admin-nav-badge">{item.badge}</span>
                    ) : item.count != null ? (
                      <span className="admin-nav-count">{item.count}</span>
                    ) : null}
                    <ChevronRight className="admin-nav-arrow" size={15} />
                  </button>
                );
              })}
            </nav>
            <div className="admin-sidebar-foot">
              <a className="admin-side-link" href={BASE_URL}>
                <House size={16} /> Lihat situs
              </a>
              <button
                className="admin-side-link is-danger"
                onClick={logoutAdmin}
              >
                <LogOut size={16} /> Keluar
              </button>
            </div>
          </aside>

          <main className="admin-main">
            <header className="admin-topbar">
              <button
                className="admin-burger"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu"
              >
                <Menu size={20} />
              </button>
              <div className="admin-topbar-heading">
                <span className="eyebrow">
                  <span className="eyebrow-dot" /> {currentSection.kicker}
                </span>
                <h1 className="admin-topbar-title">{currentSection.title}</h1>
                <p className="admin-topbar-sub">{currentSection.subtitle}</p>
              </div>
              <div className="admin-topbar-actions">
                <button
                  className="admin-refresh"
                  onClick={() => loadAdminData(adminToken)}
                  disabled={adminLoading}
                >
                  <RefreshCw
                    size={15}
                    className={adminLoading ? "spin" : undefined}
                  />
                  <span>Muat ulang</span>
                </button>
                <span className="admin-topbar-divider" aria-hidden="true" />
                <span className="admin-user" title={adminUser || "Administrator"}>
                  <span className="admin-user-avatar">
                    {(adminUser || "A").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="admin-user-text">
                    <small>Masuk sebagai</small>
                    <strong>{adminUser || "Administrator"}</strong>
                  </span>
                </span>
              </div>
            </header>

            <div className="admin-content">
              {adminError && (
                <p className="form-error" role="alert">
                  {adminError}
                </p>
              )}
              {adminLoading ? (
                <p className="loading-note">Memuat data dashboard…</p>
              ) : adminTab === "overview" ? (
                <>
                  <section className="admin-hero">
                    <div className="admin-hero-copy">
                      <span className="admin-hero-eyebrow">
                        <span className="eyebrow-dot" /> RINGKASAN HARI INI
                      </span>
                      <h2>
                        Semua aktivitas kos,
                        <br />
                        <em>dalam satu layar.</em>
                      </h2>
                      <p>
                        Pantau pengajuan sewa, pembayaran, ketersediaan kamar,
                        dan laporan penghuni tanpa berpindah halaman.
                      </p>
                    </div>
                    <div className="admin-hero-actions">
                      <button type="button" onClick={() => selectTab("bookings")}>
                        Lihat pengajuan <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        className="is-ghost"
                        onClick={() => selectTab("rooms")}
                      >
                        Kelola kamar
                      </button>
                    </div>
                  </section>

                  <div className="stat-grid">
                    <article className="stat-card">
                      <span className="stat-icon">
                        <House size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Total kamar</small>
                        <strong>{adminRooms.length}</strong>
                        <em className="stat-caption">
                          {availableRooms} siap disewa
                        </em>
                      </div>
                    </article>
                    <article className="stat-card is-good">
                      <span className="stat-icon">
                        <BedDouble size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Kamar kosong</small>
                        <strong>{availableRooms}</strong>
                        <em className="stat-caption">
                          {occupiedRooms} kamar terisi
                        </em>
                      </div>
                    </article>
                    <article className="stat-card is-warn">
                      <span className="stat-icon">
                        <CalendarCheck size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Pengajuan menunggu</small>
                        <strong>{pendingBookings}</strong>
                        <em className="stat-caption">
                          {pendingBookings
                            ? "Perlu konfirmasi pengelola"
                            : "Semua sudah ditangani"}
                        </em>
                      </div>
                    </article>
                    <article className="stat-card is-warn">
                      <span className="stat-icon">
                        <MessageCircle size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Pertanyaan baru</small>
                        <strong>{openInquiries}</strong>
                        <em className="stat-caption">
                          {openInquiries
                            ? "Menunggu dibalas"
                            : "Tidak ada pertanyaan baru"}
                        </em>
                      </div>
                    </article>
                    <article className="stat-card is-warn">
                      <span className="stat-icon">
                        <Wallet size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Bukti bayar menunggu</small>
                        <strong>{pendingPayments}</strong>
                        <em className="stat-caption">
                          {pendingPayments
                            ? "Perlu diverifikasi"
                            : "Tidak ada antrean"}
                        </em>
                      </div>
                    </article>
                    <article className="stat-card is-danger">
                      <span className="stat-icon">
                        <Wrench size={18} />
                      </span>
                      <div className="stat-body">
                        <small>Laporan terbuka</small>
                        <strong>{openReports}</strong>
                        <em className="stat-caption">
                          {openReports
                            ? "Perlu tindak lanjut"
                            : "Semua laporan tertangani"}
                        </em>
                      </div>
                    </article>
                  </div>

                  <div className="overview-columns">
                    <section className="overview-card">
                      <div className="overview-card-head">
                        <h3>Pengajuan terbaru</h3>
                        <button onClick={() => selectTab("bookings")}>
                          Lihat semua <ArrowRight size={13} />
                        </button>
                      </div>
                      {recentBookings.length ? (
                        <div className="overview-list">
                          {recentBookings.map((booking) => (
                            <div className="overview-row" key={booking.id}>
                              <span className="overview-avatar" aria-hidden="true">
                                {(booking.name || "?")
                                  .trim()
                                  .charAt(0)
                                  .toUpperCase()}
                              </span>
                              <div className="overview-row-main">
                                <strong>{booking.name}</strong>
                                <small>
                                  {booking.roomName} · masuk {booking.moveIn}
                                </small>
                              </div>
                              <span
                                className={`status-pill status-${bookingPill(
                                  booking,
                                )}`}
                              >
                                {bookingLabel(booking)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-results">
                          <BedDouble size={22} />
                          <p>Belum ada pengajuan sewa.</p>
                        </div>
                      )}
                    </section>

                    <section className="overview-card">
                      <div className="overview-card-head">
                        <h3>Perlu perhatian</h3>
                      </div>
                      {attentionTotal === 0 ? (
                        <div className="attention-empty">
                          <ShieldCheck size={16} /> Semua sudah ditangani.
                        </div>
                      ) : (
                        <div className="attention-list">
                          <button
                            className="attention-item"
                            onClick={() => selectTab("bookings")}
                          >
                            <span className="attention-icon">
                              <CalendarCheck size={15} />
                            </span>
                            <span className="attention-text">
                              <strong>Pengajuan menunggu</strong>
                              <small>Perlu konfirmasi</small>
                            </span>
                            <span className="attention-count">
                              {pendingBookings}
                            </span>
                          </button>
                          <button
                            className="attention-item"
                            onClick={() => selectTab("inquiries")}
                          >
                            <span className="attention-icon">
                              <MessageCircle size={15} />
                            </span>
                            <span className="attention-text">
                              <strong>Pertanyaan baru</strong>
                              <small>Balas lewat WhatsApp</small>
                            </span>
                            <span className="attention-count">
                              {openInquiries}
                            </span>
                          </button>
                          <button
                            className="attention-item"
                            onClick={() => selectTab("bookings")}
                          >
                            <span className="attention-icon">
                              <Wallet size={15} />
                            </span>
                            <span className="attention-text">
                              <strong>Bukti bayar masuk</strong>
                              <small>Verifikasi pembayaran</small>
                            </span>
                            <span className="attention-count">
                              {pendingPayments}
                            </span>
                          </button>
                          <button
                            className="attention-item"
                            onClick={() => selectTab("reports")}
                          >
                            <span className="attention-icon">
                              <Wrench size={15} />
                            </span>
                            <span className="attention-text">
                              <strong>Laporan terbuka</strong>
                              <small>Tindak lanjuti</small>
                            </span>
                            <span className="attention-count">
                              {openReports}
                            </span>
                          </button>
                        </div>
                      )}
                    </section>
                  </div>
                </>
              ) : adminTab === "bookings" ? (
                <>
                  <div className="admin-toolbar">
                    <label className="admin-search">
                      <Search size={16} />
                      <input
                        value={bookingQuery}
                        onChange={(event) => setBookingQuery(event.target.value)}
                        placeholder="Cari nama, kamar, atau kode pengajuan"
                        aria-label="Cari pengajuan sewa"
                      />
                    </label>
                    <div className="admin-filter-chips">
                      {bookingStatusFilters.map((filter) => (
                        <button
                          key={filter.value}
                          className={`chip ${
                            bookingStatusFilter === filter.value
                              ? "is-active"
                              : ""
                          }`}
                          onClick={() => setBookingStatusFilter(filter.value)}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="admin-list">
                    {filteredBookings.length ? (
                      filteredBookings.map((booking) => (
                    <article className="admin-booking" key={booking.id}>
                      <span
                        className={`booking-rail rail-${bookingPill(booking)}`}
                        aria-hidden="true"
                      />
                      <span className="booking-avatar" aria-hidden="true">
                        {(booking.name || "?").trim().charAt(0).toUpperCase()}
                      </span>
                      <div className="admin-booking-main">
                        <div className="booking-title-row">
                          <div>
                            <strong>{booking.name}</strong>
                            <small className="booking-sub">
                              {booking.username ? `@${booking.username} · ` : ""}
                              {booking.phone}
                            </small>
                          </div>
                          <span
                            className={`status-pill status-${bookingPill(
                              booking,
                            )}`}
                          >
                            {bookingLabel(booking)}
                          </span>
                        </div>
                        <div className="booking-facts">
                          <span>
                            <BedDouble size={12} /> {booking.roomName}
                          </span>
                          <span>
                            <CalendarCheck size={12} /> Masuk {booking.moveIn}
                          </span>
                          <span>{booking.months} bulan</span>
                          {booking.roomPrice ? (
                            <span className="booking-total">
                              Rp
                              {formatPrice(booking.roomPrice * booking.months)}
                            </span>
                          ) : null}
                        </div>
                        <div className="booking-contact-row">
                          <span>{booking.email}</span>
                          {booking.code ? (
                            <span className="booking-code">
                              Kode {booking.code}
                            </span>
                          ) : (
                            <span className="booking-code is-pending">
                              Kode terbit setelah pembayaran diverifikasi
                            </span>
                          )}
                        </div>
                        {((booking.status === "pending" &&
                          booking.paymentStatus !== "paid") ||
                          booking.paymentProof) && (
                          <div className="booking-payment-row">
                            {booking.status === "pending" &&
                              booking.paymentStatus !== "paid" && (
                                <span
                                  className={`payment-badge payment-${booking.paymentStatus ?? "unpaid"}`}
                                >
                                  {booking.paymentStatus === "review"
                                    ? "Bukti transfer terunggah"
                                    : "Belum bayar"}
                                </span>
                              )}
                            {booking.paymentProof && (
                              <a
                                className="proof-link"
                                href={resolveImageUrl(booking.paymentProof)}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Lihat bukti pembayaran
                              </a>
                            )}
                          </div>
                        )}
                        {booking.note && (
                          <p className="booking-note">
                            Catatan: {booking.note}
                          </p>
                        )}
                      </div>
                      <div className="admin-booking-actions">
                        {(booking.status === "pending" ||
                          booking.status === "cancelled") && (
                          <button
                            type="button"
                            onClick={() =>
                              updateBookingStatus(booking.id, "confirmed")
                            }
                          >
                            {booking.status === "cancelled"
                              ? "Konfirmasi lagi"
                              : booking.paymentStatus === "review"
                                ? "Verifikasi & konfirmasi"
                                : "Konfirmasi"}
                          </button>
                        )}
                        {(booking.status === "pending" ||
                          booking.status === "confirmed") && (
                          <button
                            type="button"
                            className="cancel-action"
                            onClick={() =>
                              updateBookingStatus(booking.id, "cancelled")
                            }
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </article>
                  ))
                      ) : (
                        <div className="empty-results">
                          <BedDouble size={22} />
                          <p>Belum ada pengajuan sewa yang cocok.</p>
                        </div>
                      )}
                  </div>
                </>
              ) : adminTab === "rooms" ? (
                <>
                  <div className="rooms-summary">
                    <article className="rooms-stat is-good">
                      <span className="rooms-stat-icon">
                        <BedDouble size={16} />
                      </span>
                      <div>
                        <strong>{availableRooms}</strong>
                        <small>Kamar kosong</small>
                      </div>
                    </article>
                    <article className="rooms-stat is-occupied">
                      <span className="rooms-stat-icon">
                        <House size={16} />
                      </span>
                      <div>
                        <strong>{occupiedRooms}</strong>
                        <small>Kamar terisi</small>
                      </div>
                    </article>
                    <article className="rooms-stat is-total">
                      <span className="rooms-stat-icon">
                        <LayoutDashboard size={16} />
                      </span>
                      <div>
                        <strong>{adminRooms.length}</strong>
                        <small>Total kamar</small>
                      </div>
                    </article>
                  </div>
                  <div className="room-grid">
                    {adminRooms.map((room) => (
                      <article className="admin-room" key={room.id}>
                        <div className="room-media">
                          {roomPhotoUrl(room.image) ? (
                            <img
                              src={roomPhotoUrl(room.image)}
                              alt={room.name}
                            />
                          ) : (
                            <span
                              className="photo-placeholder"
                              role="img"
                              aria-label="Contoh foto kamar"
                            >
                              Contoh foto kamar
                            </span>
                          )}
                          <span
                            className={`room-status ${
                              room.available ? "is-available" : "is-occupied"
                            }`}
                          >
                            {room.available ? "Kosong" : "Terisi"}
                          </span>
                        </div>
                        <div className="room-body">
                          <div className="room-head">
                            <div>
                              <strong>{room.name}</strong>
                              <small>
                                Rp{formatPrice(room.price)} / bulan
                              </small>
                            </div>
                          </div>
                          <div className="room-actions">
                            <label
                              className={`room-upload ${
                                uploadingRoomId === room.id ? "is-busy" : ""
                              }`}
                            >
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                disabled={uploadingRoomId === room.id}
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  event.target.value = "";
                                  if (file) uploadRoomImage(room.id, file);
                                }}
                              />
                              <span>
                                {uploadingRoomId === room.id
                                  ? "Mengunggah foto…"
                                  : "Ganti foto"}
                              </span>
                              <small>JPG/PNG/WebP · maks. 5 MB</small>
                            </label>
                            <button
                              type="button"
                              className={`availability-admin-button ${
                                room.available ? "" : "is-occupied"
                              }`}
                              onClick={() => updateRoomAvailability(room)}
                            >
                              {room.available
                                ? "Tandai terisi"
                                : "Tandai tersedia"}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
            ) : adminTab === "reports" ? (
              <div className="admin-card-grid">
                <div className="card-grid-head">
                  <div>
                    <strong>{adminReports.length} laporan kendala</strong>
                    <small>
                      {openReports} terbuka ·{" "}
                      {adminReports.length - openReports} selesai/diabaikan
                    </small>
                  </div>
                  <span className="card-grid-badge">
                    <Wrench size={14} /> Tindak lanjut penghuni
                  </span>
                </div>
                {adminReports.length ? (
                  adminReports.map((report) => {
                    const draft = reportDrafts[report.id] ?? "";
                    const waText =
                      draft.trim() ||
                      `Halo ${report.name ?? "penghuni"}, mengenai laporan ${report.category}${
                        report.roomName ? ` di ${report.roomName}` : ""
                      }: ${report.message}`;
                    const waHref = report.phone
                      ? `https://wa.me/${whatsappNumber(report.phone)}?text=${encodeURIComponent(waText)}`
                      : "";
                    return (
                      <article
                        className="admin-card admin-report-card"
                        key={report.id}
                      >
                        <div className="report-card-head">
                          <span className="report-icon">
                            <Wrench size={16} />
                          </span>
                          <div className="report-head-text">
                            <strong>
                              {report.category}
                              {report.roomName ? ` · ${report.roomName}` : ""}
                            </strong>
                            <small>
                              Kode pengajuan: {report.code}
                              {report.createdAt
                                ? ` · ${report.createdAt.slice(0, 10)}`
                                : ""}
                            </small>
                          </div>
                          <span
                            className={`status-pill status-${report.status}`}
                          >
                            {reportStatusLabels[report.status] ??
                              report.status}
                          </span>
                        </div>
                        <div className="admin-card-main">
                          <p className="report-message">{report.message}</p>
                          {(report.name ||
                            report.phone ||
                            report.email) && (
                            <div className="report-meta">
                              {report.name && (
                                <span>Pelapor: {report.name}</span>
                              )}
                              {report.phone && <span>{report.phone}</span>}
                              {report.email && <span>{report.email}</span>}
                            </div>
                          )}
                          {report.reply && (
                            <p className="admin-report-reply-note">
                              <MessageCircle size={12} />
                              <span>Balasan panel: {report.reply}</span>
                            </p>
                          )}
                        </div>
                        <div className="admin-report-reply">
                          <textarea
                            rows={2}
                            maxLength={500}
                            value={draft}
                            onChange={(event) =>
                              setReportDrafts((current) => ({
                                ...current,
                                [report.id]: event.target.value,
                              }))
                            }
                            placeholder={
                              report.status === "open"
                                ? "Tulis balasan untuk penghuni…"
                                : "Tulis balasan tambahan…"
                            }
                            aria-label={`Balasan untuk laporan ${report.category}`}
                          />
                          <div className="admin-reply-actions">
                            {waHref ? (
                              <a
                                className="wa-action"
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Phone size={12} /> Balas via WhatsApp
                              </a>
                            ) : (
                              <span className="admin-section-note">
                                Nomor pelapor tidak tersedia
                              </span>
                            )}
                            <button onClick={() => saveReportReply(report)}>
                              Balas
                            </button>
                            {report.status === "open" && (
                              <>
                                <button
                                  className="cancel-action"
                                  onClick={() =>
                                    updateReportStatus(report.id, "resolved")
                                  }
                                >
                                  Tandai selesai
                                </button>
                                <button
                                  className="cancel-action"
                                  onClick={() =>
                                    updateReportStatus(report.id, "ignored")
                                  }
                                >
                                  Abaikan
                                </button>
                              </>
                            )}
                          </div>
                          <small className="admin-section-note">
                            Balasan panel muncul di menu Akses penghuni milik
                            pelapor.
                          </small>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-results">
                    <Wrench size={22} />
                    <p>Belum ada laporan kendala.</p>
                  </div>
                )}
              </div>
            ) : adminTab === "inquiries" ? (
              <div className="admin-card-grid">
                <div className="card-grid-head">
                  <div>
                    <strong>{adminInquiries.length} pertanyaan</strong>
                    <small>
                      {openInquiries} terbuka ·{" "}
                      {adminInquiries.length - openInquiries} terjawab
                    </small>
                  </div>
                  <span className="card-grid-badge is-inquiry">
                    <MessageCircle size={14} /> Tanya pemilik
                  </span>
                </div>
                {adminInquiries.length ? (
                  adminInquiries.map((inquiry) => {
                    const draft = inquiryDrafts[inquiry.id] ?? "";
                    const waText =
                      draft.trim() ||
                      `Halo ${inquiry.name}, terima kasih sudah bertanya tentang ${inquiry.topic}.`;
                    const waHref = inquiry.phone
                      ? `https://wa.me/${whatsappNumber(inquiry.phone)}?text=${encodeURIComponent(waText)}`
                      : "";
                    return (
                      <article
                        className="admin-card admin-report-card"
                        key={inquiry.id}
                      >
                        <div className="report-card-head">
                          <span className="report-icon is-inquiry">
                            <MessageCircle size={16} />
                          </span>
                          <div className="report-head-text">
                            <strong>
                              {inquiry.topic} · {inquiry.name}
                            </strong>
                            <small>
                              {inquiry.username
                                ? `@${inquiry.username} · `
                                : ""}
                              {inquiry.createdAt
                                ? inquiry.createdAt.slice(0, 10)
                                : ""}
                            </small>
                          </div>
                          <span
                            className={`status-pill ${
                              inquiry.status === "answered"
                                ? "status-confirmed"
                                : "status-pending"
                            }`}
                          >
                            {inquiry.status === "answered"
                              ? "Terjawab"
                              : "Terbuka"}
                          </span>
                        </div>
                        <div className="admin-card-main">
                          <p className="report-message">{inquiry.message}</p>
                          <div className="report-meta">
                            <span>{inquiry.phone}</span>
                            <span>{inquiry.email}</span>
                          </div>
                          {inquiry.reply && (
                            <p className="admin-report-reply-note">
                              <MessageCircle size={12} />
                              <span>Balasan panel: {inquiry.reply}</span>
                            </p>
                          )}
                        </div>
                        <div className="admin-report-reply">
                          <textarea
                            rows={2}
                            maxLength={500}
                            value={draft}
                            onChange={(event) =>
                              setInquiryDrafts((current) => ({
                                ...current,
                                [inquiry.id]: event.target.value,
                              }))
                            }
                            placeholder={
                              inquiry.status === "answered"
                                ? "Tulis balasan tambahan…"
                                : "Tulis balasan untuk calon penyewa…"
                            }
                            aria-label={`Balasan untuk pertanyaan ${inquiry.topic}`}
                          />
                          <div className="admin-reply-actions">
                            {waHref ? (
                              <a
                                className="wa-action"
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Phone size={12} /> Balas via WhatsApp
                              </a>
                            ) : (
                              <span className="admin-section-note">
                                Nomor tidak tersedia
                              </span>
                            )}
                            <button onClick={() => saveInquiryReply(inquiry)}>
                              Balas
                            </button>
                          </div>
                          <small className="admin-section-note">
                            Balasan panel muncul di akun penghuni yang bertanya.
                          </small>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-results">
                    <MessageCircle size={22} />
                    <p>Belum ada pertanyaan dari calon penyewa.</p>
                  </div>
                )}
              </div>
            ) : (
              <form className="admin-info-form" onSubmit={saveKostInfo}>
                <label>
                  Nama / alamat kost
                  <input
                    required
                    maxLength="200"
                    value={kostDraft.address}
                    onChange={(event) =>
                      setKostDraft({ ...kostDraft, address: event.target.value })
                    }
                    placeholder="Puspita Kost"
                  />
                </label>
                <label>
                  Kata kunci lokasi di Google Maps
                  <input
                    required
                    maxLength="200"
                    value={kostDraft.mapQuery}
                    onChange={(event) =>
                      setKostDraft({ ...kostDraft, mapQuery: event.target.value })
                    }
                    placeholder="Puspita Kost"
                  />
                  <small className="admin-section-note">
                    Peta memakai pencarian Google Maps; isi nama/alamat yang
                    muncul tepat di Google Maps.
                  </small>
                </label>
                <label>
                  Fasilitas parkir
                  <textarea
                    required
                    rows="2"
                    maxLength="500"
                    value={kostDraft.parking}
                    onChange={(event) =>
                      setKostDraft({ ...kostDraft, parking: event.target.value })
                    }
                  />
                </label>
                <label>
                  Catatan seputar fasilitas
                  <textarea
                    required
                    rows="3"
                    maxLength="1000"
                    value={kostDraft.facilityNotes}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        facilityNotes: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Nama bank
                  <input
                    required
                    maxLength="80"
                    value={kostDraft.bankName}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        bankName: event.target.value,
                      })
                    }
                    placeholder="BCA"
                  />
                </label>
                <label>
                  Nomor rekening
                  <input
                    required
                    maxLength="40"
                    value={kostDraft.bankAccount}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        bankAccount: event.target.value,
                      })
                    }
                    placeholder="1234567890"
                  />
                </label>
                <label>
                  Atas nama rekening
                  <input
                    required
                    maxLength="80"
                    value={kostDraft.bankHolder}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        bankHolder: event.target.value,
                      })
                    }
                    placeholder="Pengelola Puspita-Kost"
                  />
                </label>
                <label>
                  Catatan pembayaran
                  <textarea
                    required
                    rows="2"
                    maxLength="300"
                    value={kostDraft.paymentNote}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        paymentNote: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Peraturan kost{" "}
                  <span className="optional">(satu per baris)</span>
                  <textarea
                    required
                    rows="6"
                    value={kostDraft.rulesText}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        rulesText: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Ketentuan pengajuan sewa{" "}
                  <span className="optional">(satu per baris)</span>
                  <textarea
                    required
                    rows="5"
                    value={kostDraft.termsText}
                    onChange={(event) =>
                      setKostDraft({
                        ...kostDraft,
                        termsText: event.target.value,
                      })
                    }
                  />
                </label>
                {kostSaved && (
                  <p className="admin-saved" role="status">
                    {kostSaved}
                  </p>
                )}
                <button
                  className="button button-dark full-button"
                  type="submit"
                  disabled={kostSaving}
                >
                  {kostSaving ? "Menyimpan…" : "Simpan info kost"}{" "}
                  <RefreshCw
                    size={16}
                    className={kostSaving ? "spin" : undefined}
                  />
                </button>
              </form>
            )}
              <p className="dashboard-note">
                <ShieldCheck size={13} /> Daftar email admin dibatasi melalui
                konfigurasi backend.
              </p>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<AdminApp />);