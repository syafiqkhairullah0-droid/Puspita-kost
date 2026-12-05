import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Car,
  Check,
  ClipboardList,
  Coffee,
  House,
  Info,
  KeyRound,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wifi,
  X,
} from "lucide-react";
import GuestPanel from "./guest.jsx";
import AccountPanel from "./account.jsx";
import DemoBanner from "./demo-banner.jsx";
const API_URL = import.meta.env.VITE_API_URL || "/api";
const BASE_URL = import.meta.env.BASE_URL;
const resolveImageUrl = (value) =>
  value && value.startsWith("/uploads/") ? `${API_URL}${value}` : value;
// Foto kamar dari tautan luar (mis. Unsplash) tidak ditampilkan; hanya foto
// unggahan pengelola yang tampil, selebihnya memakai placeholder teks.
const roomPhotoUrl = (value) => {
  const resolved = resolveImageUrl(value);
  return resolved && !/^(https?:)?\/\//i.test(resolved) ? resolved : "";
};
const NAV_SECTIONS = [
  { id: "kamar", label: "Cari kamar", Icon: BedDouble },
  { id: "tentang", label: "Tentang kami", Icon: Info },
  { id: "fasilitas", label: "Fasilitas", Icon: Sparkles },
  { id: "info-kost", label: "Info kost", Icon: MapPin },
];
const kosList = [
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
// Foto kamar contoh tidak dipakai; area foto menampilkan placeholder teks.
const fallbackRooms = kosList.map((room) => ({ ...room, image: null }));
const floorLabel = (floor) =>
  floor === 1 ? "Lantai bawah" : floor === 2 ? "Lantai tengah" : "Lantai atas";

const INQUIRY_TOPICS = [
  "Ketersediaan kamar",
  "Fasilitas",
  "Survei lokasi",
  "Peraturan & ketentuan",
  "Lainnya",
];

const fallbackKostInfo = {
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

const bathroomFacilitiesFor = (room) => {
  if (Array.isArray(room.bathroomFacilities) && room.bathroomFacilities.length)
    return room.bathroomFacilities;
  const shared = room.facilities.some((item) =>
    item.toLowerCase().includes("bersama"),
  );
  return [
    shared ? "Kamar mandi bersama" : "Kamar mandi dalam",
    "Shower",
    "Kloset",
    "Wastafel",
  ];
};

function InquiryForm({ form, setForm, error, state, onSubmit }) {
  const update = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });
  return (
    <form className="inquiry-form" onSubmit={onSubmit}>
      <label>
        Nama lengkap
        <input
          required
          minLength="2"
          maxLength="80"
          autoComplete="name"
          value={form.name}
          onChange={update("name")}
        />
      </label>
      <div className="form-two">
        <label>
          Nomor WhatsApp
          <input
            required
            type="tel"
            pattern="[0-9+() -]{8,20}"
            autoComplete="tel"
            value={form.phone}
            onChange={update("phone")}
          />
        </label>
        <label>
          Email
          <input
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
          />
        </label>
      </div>
      <label>
        Topik pertanyaan
        <select value={form.topic} onChange={update("topic")}>
          {INQUIRY_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </label>
      <label>
        Pertanyaan
        <textarea
          required
          rows="4"
          minLength="5"
          maxLength="500"
          value={form.message}
          onChange={update("message")}
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button button-dark full-button"
        type="submit"
        disabled={state === "submitting"}
      >
        {state === "submitting" ? "Mengirim…" : "Kirim pertanyaan"}{" "}
        <MessageCircle size={16} />
      </button>
      <small className="privacy-note">
        <ShieldCheck size={13} /> Pertanyaan hanya dibaca pengelola kost.
      </small>
    </form>
  );
}

function App() {
  const [rooms, setRooms] = useState(fallbackRooms);
  const [kostInfo, setKostInfo] = useState(fallbackKostInfo);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingState, setBookingState] = useState("idle");
  const [bookingIntent, setBookingIntent] = useState("sewa");
  const [bookingError, setBookingError] = useState("");
  const [bookingForm, setBookingForm] = useState({
    name: "",
    phone: "",
    email: "",
    moveIn: "",
    months: "6",
    note: "",
    agreed: false,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("kamar");
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const [toast, setToast] = useState("");
  const [guestOpen, setGuestOpen] = useState(false);
  const [bookingOwner, setBookingOwner] = useState(null);
  const [bookingCheckinNote, setBookingCheckinNote] = useState("");
  const [account, setAccount] = useState(null);
  const [authToken, setAuthToken] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authNotice, setAuthNotice] = useState("");
  const [authIntent, setAuthIntent] = useState("");
  const [guestCode, setGuestCode] = useState("");
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryState, setInquiryState] = useState("idle");
  const [inquiryError, setInquiryError] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquiryOwner, setInquiryOwner] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({
    name: "",
    phone: "",
    email: "",
    topic: INQUIRY_TOPICS[0],
    message: "",
  });

  useEffect(() => {
    fetch(`${API_URL}/rooms`)
      .then((response) => {
        if (!response.ok) throw new Error("Kamar belum dapat dimuat.");
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setRooms(data);
      })
      .catch(() =>
        setToast(
          "Mode pratinjau aktif — data kamar contoh sedang ditampilkan.",
        ),
      )
      .finally(() => setLoadingRooms(false));
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/kost-info`)
      .then((response) => {
        if (!response.ok) throw new Error("Info kost belum dapat dimuat.");
        return response.json();
      })
      .then((data) => {
        if (data && typeof data === "object") {
          setKostInfo((current) => ({ ...current, ...data }));
        }
      })
      .catch(() => {
        // Tetap pakai info contoh bila backend belum berjalan.
      });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Pulihkan sesi akun dari login sebelumnya. Token yang sudah tidak berlaku
  // (misalnya backend restart) otomatis dibuang agar tidak mengganggu.
  useEffect(() => {
    const stored = window.localStorage.getItem("pupita_user_token");
    if (!stored) return undefined;
    let cancelled = false;
    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${stored}` },
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("invalid");
        return response.json();
      })
      .then((data) => {
        if (!cancelled) {
          setAuthToken(stored);
          setAccount(data.user ?? null);
        }
      })
      .catch(() => {
        window.localStorage.removeItem("pupita_user_token");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // Menu utama berfungsi sebagai penunjuk progres gulir: tiap ikon mewakili
  // satu section, cincin ikon terisi sesuai progres section tersebut.
  useEffect(() => {
    const nav = navRef.current;
    const header = headerRef.current;
    const items = nav
      ? Array.from(nav.querySelectorAll("[data-section]"))
      : [];
    if (!items.length) return undefined;
    let frame = 0;
    let current = "";

    const update = () => {
      frame = 0;
      const scrollTop = window.scrollY;
      const viewport = window.innerHeight;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - viewport,
        1,
      );
      header?.style.setProperty(
        "--page-progress",
        Math.min(1, Math.max(0, scrollTop / maxScroll)).toFixed(4),
      );

      const marker = scrollTop + viewport * 0.32;
      let active = NAV_SECTIONS[0].id;
      items.forEach((item) => {
        const section = document.getElementById(item.dataset.section);
        if (!section) return;
        const top = section.getBoundingClientRect().top + scrollTop;
        const progress = Math.min(
          1,
          Math.max(0, (marker - top) / Math.max(section.offsetHeight, 1)),
        );
        item.style.setProperty("--section-progress", progress.toFixed(4));
        if (progress > 0) active = item.dataset.section;
      });

      if (scrollTop + viewport >= document.documentElement.scrollHeight - 4) {
        active = NAV_SECTIONS[NAV_SECTIONS.length - 1].id;
      }
      if (active !== current) {
        current = active;
        setActiveSection(active);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    let resizeObserver;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(onScroll);
      resizeObserver.observe(document.body);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const filteredRooms = useMemo(
    () =>
      rooms.filter(
        (room) => availabilityFilter === "all" || room.available,
      ),
    [rooms, availabilityFilter],
  );
  const availableRoomCount = rooms.filter((room) => room.available).length;
  const mapQuery = kostInfo.mapQuery || kostInfo.address;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(
    mapQuery,
  )}&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    mapQuery,
  )}`;

  const beginBooking = (room) => {
    setSelectedRoom(null);
    setBookingRoom(room);
    setBookingState("idle");
    setBookingError("");
    setBookingIntent("sewa");
    setInquiryState("idle");
    setInquiryError("");
    setBookingForm({
      name: "",
      phone: "",
      email: "",
      moveIn: "",
      months: "6",
      note: "",
      agreed: false,
    });
  };

  const openAuth = (mode = "login", message = "", intent = "") => {
    setAuthMode(mode);
    setAuthNotice(message);
    setAuthIntent(intent);
    setAuthOpen(true);
  };

  // Pengajuan sewa hanya untuk pemilik akun. Login cuma memasukkan pengguna;
  // form pengajuan tidak dibuka otomatis supaya tidak terkesan membooking.
  const openBooking = (room) => {
    if (!account) {
      openAuth(
        "login",
        "Masuk atau daftar dulu untuk mengajukan sewa. Setelah masuk, tekan Ajukan sewa lagi.",
        "booking",
      );
      return;
    }
    beginBooking(room);
  };

  // Tanya pemilik juga wajib akun agar pengelola punya kontak yang jelas.
  const openInquiry = () => {
    if (!account) {
      openAuth(
        "login",
        "Masuk atau daftar dulu untuk bertanya. Setelah masuk, buka Tanya pemilik lagi.",
        "inquiry",
      );
      return;
    }
    setInquiryState("idle");
    setInquiryError("");
    setInquiryOpen(true);
  };

  const handleAuthed = (token, user) => {
    setAuthToken(token);
    setAccount(user);
    window.localStorage.setItem("pupita_user_token", token);
    setAuthNotice("");
    setAuthOpen(false);
    const hints = {
      booking: " Silakan tekan Ajukan sewa lagi untuk melanjutkan.",
      inquiry: " Silakan buka Tanya pemilik lagi untuk melanjutkan.",
    };
    setToast(
      `Kamu sudah masuk sebagai @${user.username}.${hints[authIntent] ?? ""}`,
    );
    setAuthIntent("");
  };

  const logoutAccount = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });
    } catch {
      // Token tetap dibuang di sisi klien walau server tidak terjangkau.
    }
    window.localStorage.removeItem("pupita_user_token");
    setAuthToken("");
    setAccount(null);
    setAuthOpen(false);
    setInquiryOpen(false);
    setAuthIntent("");
    setToast("Kamu sudah keluar dari akun.");
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    setBookingState("submitting");
    setBookingError("");
    try {
      const headers = { "Content-Type": "application/json" };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          roomId: bookingRoom.id,
          name: bookingForm.name.trim(),
          phone: bookingForm.phone.trim(),
          email: bookingForm.email.trim(),
          moveIn: bookingForm.moveIn,
          months: Number(bookingForm.months),
          note: bookingForm.note.trim(),
          agreeTerms: bookingForm.agreed,
        }),
      });
      const data = await response.json();
      if (response.status === 401) {
        window.localStorage.removeItem("pupita_user_token");
        setAuthToken("");
        setAccount(null);
        setBookingError(
          data.error || "Sesi akun berakhir. Silakan masuk lagi.",
        );
        setBookingState("error");
        return;
      }
      if (!response.ok)
        throw new Error(data.error || "Pengajuan sewa belum berhasil dikirim.");
      setBookingOwner(data.owner ?? null);
      setBookingCheckinNote(data.checkinNote ?? "");
      setBookingState("success");
    } catch (error) {
      setBookingError(
        error.message === "Failed to fetch"
          ? "Server pengajuan belum berjalan. Jalankan backend di port 4000, lalu coba lagi."
          : error.message,
      );
      setBookingState("error");
    }
  };

  const submitInquiry = async (event) => {
    event.preventDefault();
    setInquiryState("submitting");
    setInquiryError("");
    try {
      const response = await fetch(`${API_URL}/inquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: inquiryForm.name.trim(),
          phone: inquiryForm.phone.trim(),
          email: inquiryForm.email.trim(),
          topic: inquiryForm.topic,
          message: inquiryForm.message.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        window.localStorage.removeItem("pupita_user_token");
        setAuthToken("");
        setAccount(null);
        setInquiryError(data.error || "Sesi akun berakhir. Silakan masuk lagi.");
        setInquiryState("error");
        return;
      }
      if (!response.ok)
        throw new Error(data.error || "Pertanyaan belum berhasil dikirim.");
      setInquiryOwner(data.owner ?? null);
      setInquiryMessage(data.message ?? "Pertanyaan terkirim ke pemilik.");
      setInquiryForm((form) => ({ ...form, message: "" }));
      setInquiryState("success");
    } catch (error) {
      setInquiryError(
        error.message === "Failed to fetch"
          ? "Server belum dapat dihubungi. Jalankan backend lalu coba lagi."
          : error.message,
      );
      setInquiryState("error");
    }
  };

  const showKostInfo = () => {
    setSelectedRoom(null);
    window.setTimeout(() => {
      document
        .getElementById("info-kost")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 0);
  };

  return (
    <div className="app-shell">
      <DemoBanner />
      <header className="site-header" ref={headerRef}>
        <a className="brand" href="#" aria-label="Puspita-Kost, halaman utama">
          <span className="brand-mark">
            <House size={18} strokeWidth={2.2} />
          </span>
          <span>
            PUSPITA<span className="brand-light">-KOST</span>
          </span>
        </a>
        <nav
          className="desktop-nav scroll-nav"
          aria-label="Navigasi utama"
          ref={navRef}
        >
          {NAV_SECTIONS.map(({ id, label, Icon }) => (
            <a
              key={id}
              className={`scroll-nav-item${activeSection === id ? " is-active" : ""}`}
              data-section={id}
              href={`#${id}`}
              aria-label={label}
              aria-current={activeSection === id ? "location" : undefined}
              title={label}
            >
              <span className="scroll-nav-icon">
                <Icon size={14} strokeWidth={2.1} />
              </span>
              <span className="scroll-nav-label">{label}</span>
            </a>
          ))}
          <button
            className="nav-link-button scroll-nav-item scroll-nav-cta"
            onClick={() => {
              setGuestCode("");
              setGuestOpen(true);
            }}
            aria-label="Akses penghuni"
            title="Akses penghuni"
          >
            <span className="scroll-nav-icon">
              <KeyRound size={14} strokeWidth={2.1} />
            </span>
            <span className="scroll-nav-label">Akses penghuni</span>
          </button>
        </nav>
        <div className="header-actions">
          <button
            className={`nav-login account-entry ${account ? "is-signed-in" : ""}`}
            onClick={() => openAuth(account ? "profile" : "login")}
          >
            <UserRound size={15} />
            <span>{account ? `Halo, ${account.username}` : "Masuk"}</span>
          </button>
          <button
            className="mobile-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <nav className="mobile-nav" aria-label="Navigasi seluler">
            {NAV_SECTIONS.map(({ id, label, Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className={activeSection === id ? "is-active" : undefined}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-label">
                  <Icon size={15} /> {label}
                </span>
                <ArrowRight size={15} />
              </a>
            ))}
            <button
              className="mobile-nav-button"
              onClick={() => {
                setMobileMenuOpen(false);
                openInquiry();
              }}
            >
              Tanya pemilik <ArrowRight size={15} />
            </button>
            <button
              className="mobile-nav-button"
              onClick={() => {
                setMobileMenuOpen(false);
                setGuestCode("");
                setGuestOpen(true);
              }}
            >
              Akses penghuni <ArrowRight size={15} />
            </button>
            <button
              className="mobile-nav-button"
              onClick={() => {
                setMobileMenuOpen(false);
                openAuth(account ? "profile" : "login");
              }}
            >
              {account ? "Akun saya" : "Masuk / daftar"}{" "}
              <ArrowRight size={15} />
            </button>
          </nav>
        )}
      </header>

      <main>
        <section className="hero">
          <img
            className="hero-photo"
            src={`${BASE_URL}hero-puspita-kost.jpg`}
            alt="Tampak depan bangunan Puspita Kost"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <div className="eyebrow hero-eyebrow">
              <span className="eyebrow-dot" /> HUNIAN YANG TERASA SEPERTI RUMAH
            </div>
            <h1>
              Temukan ruang
              <br />
              untuk <em>tumbuh.</em>
            </h1>
            <p>
              Tempat istirahat yang nyaman, lingkungan yang hangat.
              <br className="desktop-break" /> Mulai cerita barumu di
              Puspita-Kost.
            </p>
            <a className="button button-light" href="#kamar">
              Temukan kamar <ArrowDown size={16} />
            </a>
          </div>
          <div className="hero-note">
            <span className="note-line" /> Ruang nyaman, hari yang lebih baik.
          </div>
          <div className="hero-count">
            01 <span>/</span> 04
          </div>
        </section>

        <section className="intro-section scroll-reveal" id="tentang">
          <div className="intro-left">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> SELAMAT DATANG DI RUMAH
            </div>
            <h2>
              Lebih dari sekadar
              <br />
              tempat <em>tinggal.</em>
            </h2>
          </div>
          <div className="intro-right">
            <p>
              Kami percaya tempat tinggal yang baik membuat setiap harimu terasa
              lebih ringan. Temukan kamar yang pas, fasilitas yang kamu
              butuhkan, dan suasana yang bikin betah.
            </p>
            <a className="text-link" href="#fasilitas">
              Kenali Puspita-Kost <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        <section className="rooms-section" id="kamar">
          <div className="section-heading scroll-reveal">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-dot" /> PILIH RUANGMU
              </div>
              <h2>
                Kamar yang pas,
                <br />
                <em>caramu sendiri.</em>
              </h2>
            </div>
            <div className="rooms-heading-note">
              <span>{String(rooms.length).padStart(2, "0")}</span>
              <p>
                {availableRoomCount} kamar sedang
                <br />
                kosong untuk ditempati
              </p>
            </div>
          </div>

          <div className="filter-bar">
            <div
              className="availability-tabs"
              role="tablist"
              aria-label="Filter ketersediaan kamar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={availabilityFilter === "all"}
                className={availabilityFilter === "all" ? "is-active" : ""}
                onClick={() => setAvailabilityFilter("all")}
              >
                Semua kamar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={availabilityFilter === "available"}
                className={
                  availabilityFilter === "available" ? "is-active" : ""
                }
                onClick={() => setAvailabilityFilter("available")}
              >
                Kamar kosong
              </button>
            </div>
            <span className="filter-result">
              {availableRoomCount} kamar kosong
            </span>
          </div>

          {loadingRooms && (
            <p className="loading-note">Memuat pilihan kamar…</p>
          )}
          <div className="room-grid">
            {filteredRooms.map((room, index) => (
              <article
                className={`room-card scroll-reveal ${index === 0 ? "room-card-featured" : ""}`}
                key={room.id}
                style={{ "--reveal-delay": `${Math.min(index * 100, 300)}ms` }}
              >
                <button
                  className="room-image-wrap"
                  onClick={() => setSelectedRoom(room)}
                  aria-label={`Lihat detail ${room.name}`}
                >
                  {roomPhotoUrl(room.image) ? (
                    <img src={roomPhotoUrl(room.image)} alt={room.name} />
                  ) : (
                    <span
                      className="photo-placeholder"
                      role="img"
                      aria-label="Contoh foto kamar"
                    >
                      Contoh foto kamar
                    </span>
                  )}
                  <span className={`status-dot-wrap ${room.available ? "is-available" : "is-occupied"}`}>
                    <span className="status-dot" />
                    {room.available ? "Kosong" : "Terisi"}
                  </span>
                  <span className="image-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                </button>
                <div className="room-info">
                  <div className="room-type">
                    {room.type} <span>·</span> {room.area} m²{" "}
                    <span>·</span> {floorLabel(room.floor)}
                  </div>
                  <button
                    className="room-title"
                    onClick={() => setSelectedRoom(room)}
                  >
                    {room.name}
                  </button>
                  <div className="room-bottom">
                    <button
                      className="room-book-link"
                      onClick={() => openBooking(room)}
                      disabled={!room.available}
                    >
                      {room.available ? (
                        <>
                          Ajukan sewa <ArrowRight size={15} />
                        </>
                      ) : (
                        "Sedang terisi"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {!filteredRooms.length && (
              <div className="empty-results">
                <Search size={24} />
                <h3>Belum ada kamar kosong</h3>
                <p>Silakan cek kembali nanti atau lihat semua kamar.</p>
              </div>
            )}
          </div>
          <div className="room-footnote">
            <span>
              <Check size={14} /> Kamar hijau siap ditempati
            </span>
          </div>
        </section>

        <section className="features-section scroll-reveal" id="fasilitas">
          <div className="features-visual">
            <div
              className="photo-placeholder photo-feature"
              role="img"
              aria-label="Contoh foto ruang bersama"
            >
              Contoh foto ruang bersama
            </div>
            <div className="visual-caption">
              <span className="caption-dot" /> RUANG BERSAMA PUSPITA-KOST
            </div>
            <div className="visual-card">
              <span>Ruang untuk</span>
              <strong>jadi diri sendiri.</strong>
              <ArrowUpRight size={17} />
            </div>
          </div>
          <div className="features-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> KENYAMANAN SEHARI-HARI
            </div>
            <h2>
              Semua yang
              <br />
              kamu <em>butuhkan.</em>
            </h2>
            <p>
              Dirancang supaya kamu bisa fokus menjalani hari — dan selalu punya
              tempat nyaman untuk pulang.
            </p>
            <div className="feature-list">
              <div className="feature-item">
                <span>
                  <Wifi size={18} />
                </span>
                <div>
                  <strong>Wi-Fi cepat</strong>
                  <small>Siap mendukung kerja dan waktumu.</small>
                </div>
              </div>
              <div className="feature-item">
                <span>
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <strong>Lingkungan aman</strong>
                  <small>Akses terjaga, istirahat lebih tenang.</small>
                </div>
              </div>
              <div className="feature-item">
                <span>
                  <Coffee size={18} />
                </span>
                <div>
                  <strong>Ruang bersama</strong>
                  <small>Tempat santai dan bertemu tetangga.</small>
                </div>
              </div>
            </div>
            <a className="text-link" href="#kamar">
              Lihat pilihan kamar <ArrowRight size={16} />
            </a>
          </div>
        </section>

        <section className="kost-info-section" id="info-kost">
          <div className="section-heading scroll-reveal">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-dot" /> INFORMASI KOST
              </div>
              <h2>
                Kenali rumahmu,
                <br />
                <em>sebelum pindah.</em>
              </h2>
            </div>
            <div className="rooms-heading-note">
              <span>01</span>
              <p>
                Lokasi, aturan,
                <br />
                dan ketentuan sewa
              </p>
            </div>
          </div>

          <div className="kost-info-grid scroll-reveal">
            <article className="kost-info-card kost-map-card">
              <span className="kost-info-icon">
                <MapPin size={18} />
              </span>
              <h3>Lokasi kost</h3>
              <p>{kostInfo.address}</p>
              <div className="kost-map">
                <iframe
                  src={mapEmbedUrl}
                  title={`Peta lokasi ${kostInfo.address}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <a
                className="text-link"
                href={mapLink}
                target="_blank"
                rel="noreferrer"
              >
                Buka di Google Maps <ArrowUpRight size={15} />
              </a>
            </article>

            <article className="kost-info-card">
              <span className="kost-info-icon">
                <Car size={18} />
              </span>
              <h3>Fasilitas parkir</h3>
              <p>{kostInfo.parking}</p>
            </article>

            <article className="kost-info-card">
              <span className="kost-info-icon">
                <ClipboardList size={18} />
              </span>
              <h3>Catatan fasilitas</h3>
              <p>{kostInfo.facilityNotes}</p>
            </article>

            <article className="kost-info-card">
              <span className="kost-info-icon">
                <ShieldCheck size={18} />
              </span>
              <h3>Peraturan kost</h3>
              <ul className="kost-rules">
                {kostInfo.rules.map((rule, index) => (
                  <li key={`${index}-${rule}`}>{rule}</li>
                ))}
              </ul>
            </article>

            <article className="kost-info-card">
              <span className="kost-info-icon">
                <Check size={18} />
              </span>
              <h3>Ketentuan pengajuan sewa</h3>
              <ol className="kost-rules">
                {kostInfo.applicationTerms.map((term, index) => (
                  <li key={`${index}-${term}`}>{term}</li>
                ))}
              </ol>
            </article>

            <article className="kost-info-card kost-info-cta">
              <span className="kost-info-icon">
                <MessageCircle size={18} />
              </span>
              <h3>Masih ada pertanyaan?</h3>
              <p>
                Tanya langsung ke pemilik. Masuk atau daftar dulu supaya
                pengelola bisa menghubungimu kembali.
              </p>
              <button
                type="button"
                className="button button-dark"
                onClick={openInquiry}
              >
                Tanya pemilik <ArrowRight size={16} />
              </button>
            </article>
          </div>
        </section>

        <section className="cta-section scroll-reveal">
          <div className="cta-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> LANGKAH PERTAMA
            </div>
            <h2>
              Sudah siap merasa
              <br />
              <em>betah?</em>
            </h2>
            <p>Kamar nyamanmu mungkin tinggal satu klik lagi.</p>
          </div>
          <div className="cta-actions">
            <a className="button button-dark" href="#kamar">
              Pilih kamarmu <ArrowUpRight size={16} />
            </a>
          </div>
          <div className="cta-decoration">P</div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#">
          <span className="brand-mark">
            <House size={17} />
          </span>
          <span>
            PUSPITA<span className="brand-light">-KOST</span>
          </span>
        </a>
        <p>Ruang nyaman, hari yang lebih baik.</p>
        <span className="footer-copy">
          © {new Date().getFullYear()} Puspita-Kost
        </span>
      </footer>

      {selectedRoom && (
        <div
          className="overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRoom(null);
          }}
        >
          <section
            className="dialog room-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="room-dialog-title"
          >
            <button
              className="close-button"
              onClick={() => setSelectedRoom(null)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
            {roomPhotoUrl(selectedRoom.image) ? (
              <img
                className="dialog-room-image"
                src={roomPhotoUrl(selectedRoom.image)}
                alt={selectedRoom.name}
              />
            ) : (
              <div
                className="dialog-room-image photo-placeholder"
                role="img"
                aria-label="Contoh foto kamar"
              >
                Contoh foto kamar
              </div>
            )}
            <div className="dialog-room-content">
              <div className="room-type">
                {selectedRoom.type} <span>·</span> {selectedRoom.area} m²{" "}
                <span>·</span> {floorLabel(selectedRoom.floor)}
              </div>
              <h2 id="room-dialog-title">{selectedRoom.name}</h2>
              <p>{selectedRoom.description}</p>
              <div className="room-detail-meta">
                <div>
                  <small>Tipe kamar</small>
                  <strong>{selectedRoom.type}</strong>
                </div>
                <div>
                  <small>Fasilitas parkir</small>
                  <strong>{kostInfo.parking}</strong>
                </div>
              </div>
              <h3 className="room-detail-subtitle">Fasilitas kamar</h3>
              <div className="facility-chips">
                {selectedRoom.facilities.map((facility) => (
                  <span key={facility}>{facility}</span>
                ))}
              </div>
              <h3 className="room-detail-subtitle">Fasilitas kamar mandi</h3>
              <div className="facility-chips">
                {bathroomFacilitiesFor(selectedRoom).map((facility) => (
                  <span key={facility}>{facility}</span>
                ))}
              </div>
              <p className="guest-note">{kostInfo.facilityNotes}</p>
              <button
                type="button"
                className="text-link room-detail-link"
                onClick={showKostInfo}
              >
                Peraturan kost & ketentuan sewa <ArrowUpRight size={15} />
              </button>
              <div className="dialog-book-row">
                <button
                  className="button button-dark"
                  onClick={() => openBooking(selectedRoom)}
                  disabled={!selectedRoom.available}
                >
                  {selectedRoom.available ? "Ajukan sewa" : "Sedang terisi"}{" "}
                  {selectedRoom.available && <ArrowRight size={16} />}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {bookingRoom && (
        <div
          className="overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setBookingRoom(null);
          }}
        >
          <section
            className="dialog booking-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
          >
            <button
              className="close-button"
              onClick={() => setBookingRoom(null)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
            {bookingState === "success" ? (
              <div className="booking-success">
                <span className="success-icon">
                  <Check size={28} />
                </span>
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> PENGAJUAN SEWA TERKIRIM
                </div>
                <h2>
                  Terima kasih,
                  <br />
                  <em>{bookingForm.name.split(" ")[0]}.</em>
                </h2>
                <p>
                  Pengajuan sewamu sudah diterima. Lanjutkan dengan pembayaran
                  transfer, lalu unggah bukti pembayaran di akunmu. Kode akses
                  dan serah terima kunci diberikan setelah pengelola
                  memverifikasi pembayaran.
                </p>
                {bookingOwner?.phone && (
                  <a
                    className="button button-dark full-button"
                    href={`https://wa.me/${bookingOwner.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Phone size={16} /> Hubungi {bookingOwner.name ?? "pengelola"}
                  </a>
                )}
                {bookingCheckinNote && (
                  <p className="guest-note">{bookingCheckinNote}</p>
                )}
                {account && (
                  <button
                    className="button button-light full-button"
                    onClick={() => {
                      setBookingRoom(null);
                      openAuth("profile");
                    }}
                  >
                    Lanjut ke pembayaran <UserRound size={16} />
                  </button>
                )}
                <button
                  className="button button-light full-button"
                  onClick={() => setBookingRoom(null)}
                >
                  Selesai <Check size={16} />
                </button>
              </div>
            ) : bookingIntent === "tanya" && inquiryState === "success" ? (
              <div className="booking-success">
                <span className="success-icon">
                  <Check size={28} />
                </span>
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> PERTANYAAN TERKIRIM
                </div>
                <h2>
                  Terima kasih,
                  <br />
                  <em>
                    {inquiryForm.name.split(" ")[0] || "calon penghuni"}.
                  </em>
                </h2>
                <p>{inquiryMessage}</p>
                {inquiryOwner?.phone && (
                  <a
                    className="button button-dark full-button"
                    href={`https://wa.me/${inquiryOwner.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Phone size={16} /> WhatsApp{" "}
                    {inquiryOwner.name ?? "pemilik"}
                  </a>
                )}
                <button
                  className="button button-dark full-button"
                  onClick={() => {
                    setBookingIntent("sewa");
                    setInquiryState("idle");
                  }}
                >
                  Lanjut ajukan sewa <ArrowRight size={16} />
                </button>
                <button
                  className="button button-light full-button"
                  onClick={() => setBookingRoom(null)}
                >
                  Selesai <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="booking-layout">
                <div className="booking-aside">
                  <div className="eyebrow">
                    <span className="eyebrow-dot" />{" "}
                    {bookingIntent === "sewa" ? "PENGAJUAN SEWA" : "TANYA PEMILIK"}
                  </div>
                  <h2 id="booking-title">
                    {bookingIntent === "sewa" ? (
                      <>
                        Satu langkah
                        <br />
                        menuju <em>rumah.</em>
                      </>
                    ) : (
                      <>
                        Tanya dulu,
                        <br />
                        baru <em>putuskan.</em>
                      </>
                    )}
                  </h2>
                  {roomPhotoUrl(bookingRoom.image) ? (
                    <img
                      src={roomPhotoUrl(bookingRoom.image)}
                      alt={bookingRoom.name}
                    />
                  ) : (
                    <span
                      className="photo-placeholder photo-aside"
                      role="img"
                      aria-label="Contoh foto kamar"
                    >
                      Contoh foto kamar
                    </span>
                  )}
                  <span className="booking-room-name">{bookingRoom.name}</span>
                  <div className="booking-includes">
                    {bookingIntent === "sewa" ? (
                      <>
                        <span>
                          <Check size={14} /> Tanpa biaya pengajuan
                        </span>
                        <span>
                          <Check size={14} /> Konfirmasi langsung dari tim kami
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          <Check size={14} /> Gratis, tanpa komitmen
                        </span>
                        <span>
                          <Check size={14} /> Balasan lewat WhatsApp/email
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="booking-panel">
                  {bookingIntent === "sewa" ? (
                  <form className="booking-form" onSubmit={submitBooking}>
                  <div className="form-heading">
                    <span>DATA DIRI</span>
                    <span>01 — 02</span>
                  </div>
                  <label>
                    Nama lengkap
                    <input
                      required
                      minLength="2"
                      maxLength="80"
                      autoComplete="name"
                      value={bookingForm.name}
                      onChange={(event) =>
                        setBookingForm({
                          ...bookingForm,
                          name: event.target.value,
                        })
                      }
                    />
                  </label>
                  <div className="form-two">
                    <label>
                      Nomor WhatsApp
                      <input
                        required
                        type="tel"
                        pattern="[0-9+() -]{8,20}"
                        autoComplete="tel"
                        value={bookingForm.phone}
                        onChange={(event) =>
                          setBookingForm({
                            ...bookingForm,
                            phone: event.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Email
                      <input
                        required
                        type="email"
                        autoComplete="email"
                        value={bookingForm.email}
                        onChange={(event) =>
                          setBookingForm({
                            ...bookingForm,
                            email: event.target.value,
                          })
                        }
                      />
                    </label>
                  </div>
                  <div className="form-two">
                    <label>
                      Rencana masuk
                      <input
                        required
                        type="date"
                        min={new Date().toISOString().slice(0, 10)}
                        value={bookingForm.moveIn}
                        onChange={(event) =>
                          setBookingForm({
                            ...bookingForm,
                            moveIn: event.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Durasi sewa
                      <select
                        value={bookingForm.months}
                        onChange={(event) =>
                          setBookingForm({
                            ...bookingForm,
                            months: event.target.value,
                          })
                        }
                      >
                        <option value="1">1 bulan</option>
                        <option value="3">3 bulan</option>
                        <option value="6">6 bulan</option>
                        <option value="12">12 bulan</option>
                      </select>
                    </label>
                  </div>
                  <label>
                    Catatan <span className="optional">(opsional)</span>
                    <textarea
                      rows="2"
                      maxLength="300"
                      value={bookingForm.note}
                      onChange={(event) =>
                        setBookingForm({
                          ...bookingForm,
                          note: event.target.value,
                        })
                      }
                    />
                  </label>
                  <div className="booking-terms">
                    <strong>Ketentuan pengajuan sewa</strong>
                    <ol>
                      {kostInfo.applicationTerms.map((term, index) => (
                        <li key={`${index}-${term}`}>{term}</li>
                      ))}
                    </ol>
                  </div>
                  <label className="terms-check">
                    <input
                      type="checkbox"
                      required
                      checked={bookingForm.agreed}
                      onChange={(event) =>
                        setBookingForm({
                          ...bookingForm,
                          agreed: event.target.checked,
                        })
                      }
                    />
                    <span>
                      Saya sudah membaca dan menyetujui ketentuan pengajuan
                      sewa.
                    </span>
                  </label>
                  {bookingError && (
                    <p className="form-error" role="alert">
                      {bookingError}
                    </p>
                  )}
                  <button
                    type="button"
                    className="button button-light full-button"
                    onClick={() => {
                      setBookingIntent("tanya");
                      setInquiryState("idle");
                      setInquiryError("");
                      setInquiryForm((form) => ({
                        ...form,
                        name: form.name || bookingForm.name,
                        phone: form.phone || bookingForm.phone,
                        email: form.email || bookingForm.email,
                      }));
                    }}
                  >
                    <MessageCircle size={16} /> Tanya pemilik
                  </button>
                  <button
                    className="button button-dark full-button"
                    type="submit"
                    disabled={bookingState === "submitting"}
                  >
                    {bookingState === "submitting" ? "Mengirim…" : "Ajukan sewa"}{" "}
                    <ArrowRight size={16} />
                  </button>
                  <small className="privacy-note">
                    <ShieldCheck size={13} /> Data kamu hanya digunakan untuk
                    proses pengajuan sewa.
                  </small>
                  </form>
                  ) : (
                    <div className="booking-form">
                      <div className="form-heading">
                        <span>PERTANYAAN</span>
                        <span>{bookingRoom.name}</span>
                      </div>
                      <p className="guest-note">
                        Pertanyaan ini untuk {bookingRoom.name}. Balasan dikirim
                        lewat WhatsApp atau email yang kamu isi.
                      </p>
                      <InquiryForm
                        form={inquiryForm}
                        setForm={setInquiryForm}
                        error={inquiryError}
                        state={inquiryState}
                        onSubmit={submitInquiry}
                      />
                      <button
                        type="button"
                        className="button button-light full-button"
                        onClick={() => {
                          setBookingIntent("sewa");
                          setInquiryState("idle");
                          setInquiryError("");
                        }}
                      >
                        Ajukan sewa <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {inquiryOpen && (
        <div
          className="overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setInquiryOpen(false);
          }}
        >
          <section
            className="dialog inquiry-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-title"
          >
            <button
              className="close-button"
              onClick={() => setInquiryOpen(false)}
              aria-label="Tutup"
            >
              <X size={20} />
            </button>
            {inquiryState === "success" ? (
              <div className="booking-success">
                <span className="success-icon">
                  <Check size={28} />
                </span>
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> PERTANYAAN TERKIRIM
                </div>
                <h2 id="inquiry-title">
                  Terima kasih,
                  <br />
                  <em>{inquiryForm.name.split(" ")[0] || "calon penghuni"}.</em>
                </h2>
                <p>{inquiryMessage}</p>
                {inquiryOwner?.phone && (
                  <a
                    className="button button-dark full-button"
                    href={`https://wa.me/${inquiryOwner.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Phone size={16} /> WhatsApp {inquiryOwner.name ?? "pemilik"}
                  </a>
                )}
                <button
                  className="button button-light full-button"
                  onClick={() => setInquiryOpen(false)}
                >
                  Selesai <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="inquiry-body">
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> TANYA PEMILIK
                </div>
                <h2 id="inquiry-title">
                  Ada yang ingin
                  <br />
                  kamu <em>tanyakan?</em>
                </h2>
                <p className="guest-note">
                  Pertanyaanmu masuk ke kotak pesan pengelola Puspita-Kost.
                  Balasan dikirim lewat WhatsApp atau email yang kamu isi.
                </p>
                <InquiryForm
                  form={inquiryForm}
                  setForm={setInquiryForm}
                  error={inquiryError}
                  state={inquiryState}
                  onSubmit={submitInquiry}
                />
              </div>
            )}
          </section>
        </div>
      )}

      {guestOpen && (
        <GuestPanel
          initialCode={guestCode}
          onClose={() => setGuestOpen(false)}
        />
      )}

      {authOpen && (
        <AccountPanel
          token={authToken}
          account={account}
          mode={authMode}
          notice={authNotice}
          onAuthed={handleAuthed}
          onLogout={logoutAccount}
          onOpenGuest={(code) => {
            setAuthOpen(false);
            setGuestCode(code);
            setGuestOpen(true);
          }}
          onClose={() => {
            setAuthOpen(false);
            setAuthNotice("");
            setAuthIntent("");
          }}
        />
      )}

      {toast && (
        <div className="toast-message" role="status">
          {toast}
          <button onClick={() => setToast("")} aria-label="Tutup pemberitahuan">
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
