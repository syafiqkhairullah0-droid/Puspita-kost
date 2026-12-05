import {
  DEMO_ACCESS_CODE,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  DEMO_GUEST_PASSWORD,
  DEMO_GUEST_USERNAME,
  DEMO_MODE,
  resetDemoData,
} from "./demo.js";

const BASE_URL = import.meta.env.BASE_URL;

export default function DemoBanner({ context = "guest" }) {
  if (!DEMO_MODE) return null;
  return (
    <div className={`demo-banner demo-banner-${context}`} role="status">
      <span className="demo-banner-badge">Mode Demo</span>
      <p>
        Data contoh. Penghuni <code>{DEMO_GUEST_USERNAME}</code> /{" "}
        <code>{DEMO_GUEST_PASSWORD}</code> · Admin{" "}
        <code>{DEMO_ADMIN_EMAIL}</code> / <code>{DEMO_ADMIN_PASSWORD}</code> ·
        Kode akses <code>{DEMO_ACCESS_CODE}</code>
      </p>
      <span className="demo-banner-actions">
        {context === "guest" ? (
          <a href={`${BASE_URL}admin.html`}>Panel admin</a>
        ) : (
          <a href={BASE_URL}>Lihat situs</a>
        )}
        <button type="button" onClick={resetDemoData}>
          Reset data
        </button>
      </span>
    </div>
  );
}
