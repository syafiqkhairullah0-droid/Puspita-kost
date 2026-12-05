import { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MessageCircle,
  ShieldCheck,
  Upload,
  UserRound,
  Wifi,
  X,
} from "lucide-react";
import {
  DEMO_GUEST_PASSWORD,
  DEMO_GUEST_USERNAME,
  DEMO_MODE,
} from "./demo.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const statusLabels = {
  pending: "Menunggu pembayaran",
  confirmed: "Dikonfirmasi",
  cancelled: "Dibatalkan",
};

const bookingStatusLabel = (booking) =>
  booking.status === "pending" && booking.paymentStatus === "review"
    ? "Menunggu verifikasi"
    : (statusLabels[booking.status] ?? booking.status);

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const PROOF_TYPES = ["image/jpeg", "image/png", "image/webp"];

const socialReady =
  !DEMO_MODE &&
  Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID &&
      import.meta.env.VITE_FIREBASE_APP_ID,
  );

const socialErrorMessages = {
  "auth/popup-closed-by-user": "Jendela login ditutup sebelum selesai.",
  "auth/cancelled-popup-request": "Login dibatalkan. Coba lagi.",
  "auth/popup-blocked":
    "Browser memblokir jendela login. Izinkan pop-up lalu coba lagi.",
  "auth/unauthorized-domain":
    "Domain situs ini belum diizinkan di Firebase Authentication.",
  "auth/operation-not-allowed":
    "Provider ini belum diaktifkan di Firebase Console.",
  "auth/account-exists-with-different-credential":
    "Email ini sudah terdaftar dengan metode login lain. Masuk dengan metode tersebut.",
  "auth/network-request-failed":
    "Tidak bisa menghubungi layanan login. Periksa koneksi lalu coba lagi.",
  "auth/too-many-requests":
    "Terlalu banyak percobaan login. Tunggu sebentar lalu coba lagi.",
};

const socialErrorMessage = (error) => {
  if (error?.code === "auth/unauthorized-domain") {
    const host = window.location.hostname || "domain ini";
    return `Domain "${host}" belum diizinkan di Firebase Authentication. Tambahkan "${host}" (tanpa http:// dan tanpa port) di Authentication → Settings → Authorized domains, lalu coba lagi beberapa menit kemudian.`;
  }
  return (
    socialErrorMessages[error?.code] ||
    "Login sosial gagal. Coba lagi sebentar lagi."
  );
};

function GoogleMark() {
  return (
    <svg className="social-icon" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12z"
      />
    </svg>
  );
}

/**
 * Dialog akun penghuni: daftar/masuk dengan username + password, lalu
 * menampilkan booking yang terikat ke akun tersebut.
 */
export default function AccountPanel({
  token,
  account,
  mode = "login",
  notice = "",
  onAuthed,
  onLogout,
  onClose,
  onOpenGuest,
}) {
  const [tab, setTab] = useState(account ? "profile" : mode);
  const [form, setForm] = useState({
    username: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState("");
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [kostInfo, setKostInfo] = useState(null);
  const [uploadingId, setUploadingId] = useState("");
  const [uploadError, setUploadError] = useState("");

  useEffect(() => {
    setTab(account ? "profile" : mode);
    setError("");
  }, [account, mode]);

  useEffect(() => {
    if (!account) return undefined;
    let cancelled = false;
    fetch(`${API_URL}/kost-info`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data) setKostInfo(data);
      })
      .catch(() => {
        // Info transfer tidak wajib; form pembayaran tetap tampil.
      });
    return () => {
      cancelled = true;
    };
  }, [account]);

  useEffect(() => {
    if (!account || !token) return undefined;
    let cancelled = false;
    setBookingsLoading(true);
    setBookingsError("");
    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Akun gagal dimuat.");
        return data;
      })
      .then((data) => {
        if (!cancelled) {
          setBookings(Array.isArray(data.bookings) ? data.bookings : []);
          setInquiries(Array.isArray(data.inquiries) ? data.inquiries : []);
        }
      })
      .catch((err) => {
        if (!cancelled) setBookingsError(err.message);
      })
      .finally(() => {
        if (!cancelled) setBookingsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [account, token]);

  const switchTab = (next) => {
    setTab(next);
    setError("");
    setForm({ username: "", password: "", confirm: "" });
    setShowPassword(false);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (tab === "register" && form.password !== form.confirm) {
      setError("Konfirmasi password belum sama.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(
        `${API_URL}/auth/${tab === "register" ? "register" : "login"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: form.username.trim().toLowerCase(),
            password: form.password,
          }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Akun belum bisa diproses.");
        return;
      }
      setForm({ username: "", password: "", confirm: "" });
      onAuthed(data.token, data.user);
    } catch {
      setError("Server belum dapat dihubungi. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const socialLogin = async (providerName) => {
    setError("");
    setSocialBusy(providerName);
    try {
      // Firebase dimuat saat dibutuhkan supaya halaman utama tetap ringan.
      const [{ firebaseAuth }, authModule] = await Promise.all([
        import("./firebase-client.js"),
        import("firebase/auth"),
      ]);
      const { signInWithPopup, GoogleAuthProvider, FacebookAuthProvider, signOut } =
        authModule;
      const provider =
        providerName === "facebook"
          ? new FacebookAuthProvider()
          : new GoogleAuthProvider();
      const credential = await signInWithPopup(firebaseAuth(), provider);
      const idToken = await credential.user.getIdToken();
      const response = await fetch(`${API_URL}/auth/firebase`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, provider: providerName }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        await signOut(firebaseAuth()).catch(() => {});
        setError(data.error || "Login sosial gagal diproses.");
        return;
      }
      setForm({ username: "", password: "", confirm: "" });
      onAuthed(data.token, data.user);
    } catch (err) {
      setError(socialErrorMessage(err));
    } finally {
      setSocialBusy("");
    }
  };

  const uploadProof = async (event, bookingId) => {
    event.preventDefault();
    setUploadError("");
    const file = event.currentTarget.elements.proof.files[0];
    if (!file) {
      setUploadError("Pilih foto bukti pembayaran dulu.");
      return;
    }
    if (!PROOF_TYPES.includes(file.type)) {
      setUploadError("Bukti harus berupa foto JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Ukuran bukti pembayaran maksimal 5 MB.");
      return;
    }
    setUploadingId(bookingId);
    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/payment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": file.type,
        },
        body: file,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setUploadError(data.error || "Bukti pembayaran gagal diunggah.");
        return;
      }
      setBookings((items) =>
        items.map((item) =>
          item.id === bookingId
            ? {
                ...item,
                paymentStatus: data.paymentStatus,
                paymentProof: data.paymentProof,
                paymentUploadedAt: data.paymentUploadedAt,
              }
            : item,
        ),
      );
      event.currentTarget.reset();
    } catch {
      setUploadError("Server belum dapat dihubungi. Coba lagi.");
    } finally {
      setUploadingId("");
    }
  };

  const initial = (account?.username || "?").charAt(0).toUpperCase();

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="dialog guest-dialog account-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
      >
        <button className="close-button" onClick={onClose} aria-label="Tutup">
          <X size={20} />
        </button>

        {account ? (
          <div className="account-view">
            <div className="account-profile-head">
              <span className="account-avatar">{initial}</span>
              <div>
                <strong>@{account.username}</strong>
                <small>Akun penghuni Puspita-Kost</small>
              </div>
              <button className="account-logout" onClick={onLogout}>
                <LogOut size={14} /> Keluar
              </button>
            </div>

            <div className="eyebrow">
              <span className="eyebrow-dot" /> PENGAJUAN SAYA
            </div>
            <h2 className="admin-title" id="account-title">
              Pengajuan sewa
              <br />
              <em>di akunmu.</em>
            </h2>

            {bookingsLoading && (
              <p className="loading-note">Memuat pengajuan sewa…</p>
            )}
            {bookingsError && (
              <p className="form-error" role="alert">
                {bookingsError}
              </p>
            )}
            {!bookingsLoading && !bookingsError && !bookings.length && (
              <div className="account-empty">
                <UserRound size={22} />
                <p>
                  Belum ada pengajuan sewa di akun ini. Pilih kamar, lalu
                  pengajuan sewa tercatat otomatis di akunmu.
                </p>
              </div>
            )}
            {bookings.length > 0 && (
              <div className="account-bookings">
                {bookings.map((booking) => (
                  <article className="account-booking" key={booking.id}>
                    <div className="account-booking-head">
                      <strong>{booking.roomName}</strong>
                      <span
                        className={`status-pill status-${
                          booking.status === "pending"
                            ? "pending"
                            : booking.status
                        }`}
                      >
                        {bookingStatusLabel(booking)}
                      </span>
                    </div>
                    {booking.code ? (
                      <small>Kode akses {booking.code}</small>
                    ) : (
                      <small>
                        Kode akses terbit setelah pembayaran diverifikasi
                        pengelola.
                      </small>
                    )}
                    <small>
                      Masuk {booking.moveIn} · {booking.months} bulan
                      {booking.roomPrice
                        ? ` · Total ${rupiah.format(
                            booking.roomPrice * booking.months,
                          )}`
                        : ""}
                    </small>
                    {booking.status === "pending" &&
                      booking.paymentStatus !== "paid" && (
                        <div className="account-payment">
                          <div className="account-payment-total">
                            <span>Total yang ditransfer</span>
                            <strong>
                              {rupiah.format(
                                (booking.roomPrice ?? 0) * booking.months,
                              )}
                            </strong>
                          </div>
                          {kostInfo && (
                            <dl className="account-bank">
                              <div>
                                <dt>Bank</dt>
                                <dd>{kostInfo.bankName}</dd>
                              </div>
                              <div>
                                <dt>No. rekening</dt>
                                <dd>{kostInfo.bankAccount}</dd>
                              </div>
                              <div>
                                <dt>Atas nama</dt>
                                <dd>{kostInfo.bankHolder}</dd>
                              </div>
                            </dl>
                          )}
                          {kostInfo?.paymentNote && (
                            <small className="account-note">
                              {kostInfo.paymentNote}
                            </small>
                          )}
                          {booking.paymentStatus === "review" ? (
                            <p className="account-payment-review">
                              <ShieldCheck size={14} /> Bukti pembayaran sudah
                              dikirim. Menunggu verifikasi pengelola.
                            </p>
                          ) : (
                            <form
                              className="account-payment-form"
                              onSubmit={(event) =>
                                uploadProof(event, booking.id)
                              }
                            >
                              <label>
                                Foto bukti transfer
                                <input
                                  name="proof"
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  required
                                />
                              </label>
                              <button
                                className="button button-dark full-button"
                                type="submit"
                                disabled={uploadingId === booking.id}
                              >
                                {uploadingId === booking.id
                                  ? "Mengunggah…"
                                  : "Unggah bukti pembayaran"}{" "}
                                <Upload size={15} />
                              </button>
                            </form>
                          )}
                          {uploadError && (
                            <p className="form-error" role="alert">
                              {uploadError}
                            </p>
                          )}
                        </div>
                      )}
                    {booking.wifi && (
                      <p className="account-wifi">
                        <Wifi size={14} />
                        <span>
                          SSID: {booking.wifi.ssid} · Password:{" "}
                          {booking.wifi.password}
                        </span>
                      </p>
                    )}
                    {booking.checkinNote && (
                      <small className="account-note">
                        {booking.checkinNote}
                      </small>
                    )}
                    {booking.status === "confirmed" && booking.code && (
                      <button
                        className="account-guest-link"
                        onClick={() => onOpenGuest(booking.code)}
                      >
                        Buka layanan penghuni <ArrowRight size={14} />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}

            {inquiries.length > 0 && (
              <div className="account-inquiry-section">
                <div className="eyebrow">
                  <span className="eyebrow-dot" /> PERTANYAAN SAYA
                </div>
                <div className="account-bookings">
                  {inquiries.map((inquiry) => (
                    <article className="account-booking" key={inquiry.id}>
                      <div className="account-booking-head">
                        <strong>{inquiry.topic}</strong>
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
                      <small>
                        {inquiry.createdAt
                          ? inquiry.createdAt.slice(0, 10)
                          : ""}
                      </small>
                      <p className="account-inquiry-message">
                        {inquiry.message}
                      </p>
                      {inquiry.reply && (
                        <p className="account-inquiry-reply">
                          <MessageCircle size={13} />
                          <span>Balasan pengelola: {inquiry.reply}</span>
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            <small className="admin-security">
              <ShieldCheck size={13} /> Satu akun hanya bisa memiliki satu
              pengajuan sewa aktif.
            </small>
          </div>
        ) : (
          <div className="admin-login">
            <span className="admin-key">
              <KeyRound size={21} />
            </span>
            <div className="eyebrow">
              <span className="eyebrow-dot" /> AKUN PENGHUNI
            </div>
            <h2 className="admin-title" id="account-title">
              {tab === "register" ? (
                <>
                  Buat akun
                  <br />
                  <em>barumu.</em>
                </>
              ) : (
                <>
                  Masuk ke
                  <br />
                  <em>akunmu.</em>
                </>
              )}
            </h2>
            <p>
              {tab === "register"
                ? socialReady
                  ? "Daftar sekali dengan Google, Facebook, atau username sendiri."
                  : "Daftar sekali, lalu ajukan sewa kamar dengan akunmu sendiri."
                : socialReady
                  ? "Masuk dengan Google, Facebook, atau username yang kamu daftarkan."
                  : "Masuk dengan username dan password yang kamu daftarkan."}
            </p>

            <div className="auth-tabs" role="tablist" aria-label="Mode akun">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                className={tab === "login" ? "is-active" : ""}
                onClick={() => switchTab("login")}
              >
                Masuk
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "register"}
                className={tab === "register" ? "is-active" : ""}
                onClick={() => switchTab("register")}
              >
                Daftar
              </button>
            </div>

            {notice && <p className="auth-notice">{notice}</p>}

            {DEMO_MODE && tab === "login" && (
              <div className="demo-inline-note">
                <span>Ingin langsung mencoba? Gunakan akun demo.</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      username: DEMO_GUEST_USERNAME,
                      password: DEMO_GUEST_PASSWORD,
                    })
                  }
                >
                  Isi akun demo
                </button>
              </div>
            )}

            {socialReady && (
              <div className="social-login">
                <button
                  type="button"
                  className="social-button"
                  onClick={() => socialLogin("google")}
                  disabled={busy || Boolean(socialBusy)}
                >
                  <GoogleMark />
                  {socialBusy === "google"
                    ? "Menghubungkan…"
                    : tab === "register"
                      ? "Daftar dengan Google"
                      : "Masuk dengan Google"}
                </button>
                <button
                  type="button"
                  className="social-button social-facebook"
                  onClick={() => socialLogin("facebook")}
                  disabled={busy || Boolean(socialBusy)}
                >
                  <FacebookMark />
                  {socialBusy === "facebook"
                    ? "Menghubungkan…"
                    : tab === "register"
                      ? "Daftar dengan Facebook"
                      : "Masuk dengan Facebook"}
                </button>
                <div className="auth-divider">
                  <span>atau dengan username</span>
                </div>
              </div>
            )}

            <form onSubmit={submit}>
              <label>
                Username
                <input
                  required
                  minLength={3}
                  maxLength={20}
                  pattern="[A-Za-z0-9._-]{3,20}"
                  autoComplete="username"
                  value={form.username}
                  onChange={(event) =>
                    setForm({ ...form, username: event.target.value })
                  }
                />
              </label>
              <label>
                Password
                <span className="admin-input-wrap">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={72}
                    autoComplete={
                      tab === "register" ? "new-password" : "current-password"
                    }
                    value={form.password}
                    onChange={(event) =>
                      setForm({ ...form, password: event.target.value })
                    }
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
              {tab === "register" && (
                <label>
                  Ulangi password
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(event) =>
                      setForm({ ...form, confirm: event.target.value })
                    }
                  />
                </label>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button button-dark full-button"
                type="submit"
                disabled={busy}
              >
                {busy
                  ? "Memproses…"
                  : tab === "register"
                    ? "Buat akun"
                    : "Masuk"}{" "}
                <ArrowRight size={16} />
              </button>
            </form>
            <small className="admin-security">
              <ShieldCheck size={14} /> Akun hanya untukmu — tidak bisa dipakai
              bersama orang lain.
            </small>
          </div>
        )}
      </section>
    </div>
  );
}
