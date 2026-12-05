import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  MessageCircle,
  Phone,
  ShieldCheck,
  Wifi,
  Wrench,
  X,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const REPORT_CATEGORIES = [
  "AC",
  "Wi-Fi",
  "Listrik",
  "Air",
  "Furnitur",
  "Kebersihan",
  "Lainnya",
];

/**
 * Panel penghuni: buka akses hunian dengan kode booking, lalu ajukan
 * check-out atau laporkan kendala. Semua endpoint menolak kode yang
 * bookingnya belum dikonfirmasi pengelola (403 dari backend).
 */
export default function GuestPanel({ onClose, initialCode = "" }) {
  const [code, setCode] = useState(initialCode);
  const [access, setAccess] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  const [category, setCategory] = useState("AC");
  const [reportMessage, setReportMessage] = useState("");
  const [reportSent, setReportSent] = useState("");
  const [reportError, setReportError] = useState("");
  const [sendingReport, setSendingReport] = useState(false);
  const [reports, setReports] = useState([]);

  const loadReports = async (accessCode) => {
    try {
      const response = await fetch(
        `${API_URL}/reports?code=${encodeURIComponent(accessCode)}`,
      );
      if (!response.ok) return;
      const data = await response.json();
      if (Array.isArray(data)) setReports(data);
    } catch {
      // Riwayat laporan tidak menghalangi akses hunian.
    }
  };

  const copyValue = async (field, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      window.setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
    }
  };

  const openAccess = async (event) => {
    event.preventDefault();
    setError("");
    setAccess(null);
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/guest-access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || "Kode pengajuan tidak ditemukan.");
        return;
      }
      setAccess(data);
      loadReports(code.trim().toUpperCase());
    } catch {
      setError(
        "Server belum dapat dihubungi. Jalankan backend lalu coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  const submitReport = async (event) => {
    event.preventDefault();
    setReportError("");
    setReportSent("");
    setSendingReport(true);
    try {
      const response = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: access.booking.code,
          category,
          message: reportMessage,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setReportError(data.error || "Laporan gagal dikirim.");
        return;
      }
      setReportSent(data.message);
      setReportMessage("");
      loadReports(access.booking.code);
    } catch {
      setReportError("Server belum dapat dihubungi. Coba lagi.");
    } finally {
      setSendingReport(false);
    }
  };

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`dialog guest-dialog${access ? " guest-dialog-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-title"
      >
        <button
          className="close-button"
          onClick={onClose}
          aria-label="Tutup"
        >
          <X size={20} />
        </button>

        {access ? (
          <div className="guest-access">
            <header className="guest-hero guest-hero-access">
              <span className="guest-active-badge">
                <Check size={13} /> Akses aktif
              </span>
              <h2 id="guest-title">{access.booking.roomName}</h2>
              <p className="guest-hero-copy">
                {access.booking.name} · Masuk {access.booking.moveIn} ·{" "}
                {access.booking.months} bulan
              </p>
              <span className="guest-code-chip">
                Kode pengajuan <strong>{access.booking.code}</strong>
              </span>
            </header>

            <div className="guest-body">
              <div className="guest-grid">
                <div className="guest-col">
                  <section className="guest-card">
                    <div className="guest-card-head">
                      <span className="guest-card-icon">
                        <Wifi size={16} />
                      </span>
                      <div>
                        <strong>Wi-Fi hunian</strong>
                        <small>Jaringan untuk penghuni</small>
                      </div>
                    </div>
                    <div className="guest-wifi-rows">
                      <div className="guest-wifi-row">
                        <span>
                          <small>SSID</small>
                          <strong>{access.wifi.ssid}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => copyValue("ssid", access.wifi.ssid)}
                          aria-label="Salin SSID"
                        >
                          {copied === "ssid" ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                      <div className="guest-wifi-row">
                        <span>
                          <small>Password</small>
                          <strong>{access.wifi.password}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue("password", access.wifi.password)
                          }
                          aria-label="Salin password Wi-Fi"
                        >
                          {copied === "password" ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  </section>
                </div>

                <section className="guest-card guest-key-card">
                  <div className="guest-card-head">
                    <span className="guest-card-icon">
                      <KeyRound size={16} />
                    </span>
                    <div>
                      <strong>Serah terima kunci</strong>
                      <small>Setelah pembayaran terverifikasi</small>
                    </div>
                  </div>
                  <ol className="guest-key-steps">
                    <li>
                      <Check size={12} /> Pembayaran sewa sudah diverifikasi
                      pengelola.
                    </li>
                    <li>
                      <Check size={12} /> Datang membawa KTP dan tunjukkan kode
                      pengajuan ini.
                    </li>
                    <li>
                      <Check size={12} /> Kunci kamar diserahkan langsung oleh
                      pengelola.
                    </li>
                  </ol>
                  {access.checkinNote && (
                    <p className="guest-note">{access.checkinNote}</p>
                  )}
                  {access.owner?.phone && (
                    <a
                      className="guest-wa-link"
                      href={`https://wa.me/${access.owner.phone.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Phone size={14} /> Chat{" "}
                      {access.owner.name ?? "pengelola"}
                    </a>
                  )}
                </section>
              </div>

              <section className="guest-card guest-report-card">
                <div className="guest-card-head">
                  <span className="guest-card-icon">
                    <Wrench size={16} />
                  </span>
                  <div>
                    <strong>Laporkan kendala</strong>
                    <small>Sampaikan masalah di kamar</small>
                  </div>
                </div>
                <form onSubmit={submitReport}>
                  <label>
                    Kategori
                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                    >
                      {REPORT_CATEGORIES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Ceritakan kendalanya
                    <textarea
                      required
                      minLength={5}
                      maxLength={500}
                      rows={3}
                      value={reportMessage}
                      onChange={(event) =>
                        setReportMessage(event.target.value)
                      }
                    />
                  </label>
                  {reportError && (
                    <p className="form-error" role="alert">
                      {reportError}
                    </p>
                  )}
                  {reportSent && (
                    <p className="form-success" role="status">
                      {reportSent}
                    </p>
                  )}
                  <button
                    className="button button-dark full-button"
                    type="submit"
                    disabled={sendingReport}
                  >
                    {sendingReport ? "Mengirim…" : "Kirim laporan"}{" "}
                    <ArrowRight size={16} />
                  </button>
                </form>

                {reports.length > 0 && (
                  <div className="guest-history">
                    <h3 className="guest-subtitle">Laporan kamu</h3>
                    <div className="guest-reports">
                      {reports.map((report) => (
                        <article className="guest-report" key={report.id}>
                          <div className="guest-report-head">
                            <strong>{report.category}</strong>
                            <span
                              className={`status-pill status-${report.status}`}
                            >
                              {report.status === "open"
                                ? "Menunggu"
                                : report.status === "ignored"
                                  ? "Diabaikan"
                                  : "Selesai"}
                            </span>
                          </div>
                          <small>
                            {report.createdAt
                              ? report.createdAt.slice(0, 10)
                              : ""}
                          </small>
                          <p>{report.message}</p>
                          {report.reply && (
                            <p className="guest-report-reply">
                              <MessageCircle size={12} />
                              <span>Balasan pengelola: {report.reply}</span>
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <small className="admin-security guest-contact-note">
                <Phone size={14} /> Butuh bantuan langsung? Hubungi pengelola
                lewat WhatsApp di halaman utama.
              </small>
            </div>
          </div>
        ) : (
          <div className="guest-entry">
            <header className="guest-hero">
              <span className="guest-hero-icon">
                <KeyRound size={22} />
              </span>
              <p className="guest-hero-eyebrow">
                <span className="eyebrow-dot" /> AKSES PENGHUNI
              </p>
              <h2 id="guest-title">
                Buka akses
                <br />
                <em>hunianmu.</em>
              </h2>
              <p className="guest-hero-copy">
                Masukkan kode pengajuan untuk melihat Wi-Fi, catatan check-in,
                dan mengirim laporan kendala.
              </p>
            </header>

            <div className="guest-entry-body">
              <form className="guest-code-form" onSubmit={openAccess}>
                <label>
                  Kode pengajuan
                  <input
                    required
                    minLength={4}
                    value={code}
                    onChange={(event) =>
                      setCode(event.target.value.toUpperCase())
                    }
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
                  disabled={loading}
                >
                  {loading ? "Memeriksa…" : "Buka akses"}{" "}
                  <ArrowRight size={16} />
                </button>
              </form>

              <small className="admin-security">
                <ShieldCheck size={14} /> Akses terbuka setelah pengajuan sewa
                dikonfirmasi pengelola.
              </small>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
