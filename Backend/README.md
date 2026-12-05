# Puspita-Kost — Backend

REST API Express untuk pengajuan sewa kos. Data disimpan di `data/store.json`.

## Struktur folder

```text
Backend/
├── api/
│   └── index.js           # entry point Vercel Functions
├── data/
│   ├── store.json         # dibuat otomatis bila belum ada
│   └── uploads/           # foto kamar dan bukti pembayaran hasil unggahan
├── src/
│   ├── admin-auth.js      # login admin + sesi token
│   ├── user-auth.js       # akun penghuni: hash password + sesi token
│   ├── firebase-verify.js # verifikasi Firebase ID token + cache
│   ├── rate-limit.js      # pembatas laju per IP
│   ├── app.js             # routes, validasi, dan middleware API
│   ├── server.js          # server lokal
│   └── store.js           # baca/tulis data JSON
├── .env.example
├── package.json
└── vercel.json
```

## Menjalankan lokal

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

API lokal tersedia di `http://localhost:4000`; endpoint `GET /health` untuk pemeriksaan.

## Konfigurasi admin

Isi dua variabel pada `.env`:

| Variabel | Kegunaan |
| --- | --- |
| `ADMIN_EMAILS` | Email yang boleh masuk dashboard, dipisah koma bila lebih dari satu. |
| `ADMIN_PASSWORD` | Password admin lokal. Kosong berarti login lokal dimatikan; dashboard tetap bisa dipakai lewat Firebase Authentication. |

Password lokal dibandingkan sebagai hash SHA-256 dengan `timingSafeEqual`, dan tidak pernah dikirim ke browser. Login yang berhasil menghasilkan token sesi acak 256-bit berlaku 8 jam. Token disimpan di memori dalam bentuk hash dan hilang setiap backend restart.

## Login admin dengan Firebase

Dashboard admin (`admin.html`) memakai Firebase Authentication bila `VITE_FIREBASE_*` diisi di frontend. Backend memverifikasi ID token lewat Identity Toolkit, jadi backend juga butuh:

| Variabel | Kegunaan |
| --- | --- |
| `FIREBASE_PROJECT_ID` | ID project Firebase, mis. `puspita-kost`. |
| `FIREBASE_API_KEY` | Web API key dari Firebase Console > Project settings. |
| `ADMIN_FIREBASE_UIDS` | Opsional, disarankan: UID akun Firebase admin dari Authentication > Users, dipisah koma. |

Email akun Firebase yang dipakai login **wajib** ada di `ADMIN_EMAILS`. Untuk mencegah orang mendaftarkan email admin tanpa memverifikasinya, backend menolak token dengan `emailVerified: false`. Cara paling praktis dan paling aman: salin UID akun admin dari Firebase Console ke `ADMIN_FIREBASE_UIDS` — bila daftar UID diisi, hanya UID tersebut yang diterima. Token yang sudah terverifikasi di-cache 5 menit untuk mengurangi panggilan ke Google, dengan timeout 5 detik dan gagal-tertutup bila Google tidak terjangkau.

## Login sosial penghuni (Google/Facebook)

Penghuni bisa masuk memakai Google atau Facebook lewat Firebase Authentication di frontend. Setelah popup login berhasil, frontend mengirim Firebase ID token ke `POST /api/auth/firebase`; backend memverifikasinya dengan mekanisme yang sama seperti login admin, sehingga `FIREBASE_PROJECT_ID` dan `FIREBASE_API_KEY` (atau `VITE_FIREBASE_API_KEY`) wajib terisi di `Backend/.env`. Bila belum terisi, endpoint menjawab `503`.

Akun sosial disimpan di `users` dengan `firebaseUid`, `provider` (`google`/`facebook`), dan `email`. Username dibuat otomatis dari bagian depan email (mis. `siti.rahma@gmail.com` → `siti.rahma`, ditambah angka bila sudah dipakai). Bila email provider terverifikasi dan sudah ada akun lama dengan email yang sama, akun itu ditautkan; email yang belum terverifikasi (umum pada Facebook) tidak ditautkan otomatis agar tidak bisa dipakai mengambil alih akun. Email yang sudah terhubung ke UID sosial lain ditolak `409`. Pengajuan sewa dan sesi tetap memakai mekanisme akun yang sudah ada, jadi fitur pengajuan sewa dan pembayaran langsung berlaku untuk akun sosial.

Panduan mengaktifkan provider Google/Facebook di Firebase Console ada di [`Frontend/README.md`](../Frontend/README.md).

## Keamanan dan operasional

- Header keamanan (`nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS di produksi) dipasang untuk semua respons.
- `Cache-Control: no-store` mencegah data pengajuan sewa tersimpan di cache proxy/browser.
- CORS mengizinkan origin dari `FRONTEND_ORIGIN` (boleh dipisah koma), varian `localhost`/`127.0.0.1`, serta domain Firebase Hosting milik `FIREBASE_PROJECT_ID` (`https://<project>.web.app` dan `https://<project>.firebaseapp.com`). Saat `NODE_ENV` bukan `production`, origin jaringan lokal/privat (IP `10.x`, `172.16–31.x`, `192.168.x`, `*.local`) juga diterima agar bisa dites dari HP. Origin yang ditolak akan disebutkan di pesan `403` sehingga mudah ditambahkan ke `FRONTEND_ORIGIN`.
- Rate limit per IP: registrasi 10/15 menit, login penghuni 30/10 menit (plus 5 kegagalan/10 menit per username+IP), pengajuan sewa 10/10 menit, pertanyaan ke pemilik 10/10 menit, akses kode pengajuan 30/10 menit, login admin 10/15 menit, dan seluruh endpoint admin 120/5 menit.
- Di belakang proxy (Vercel/Cloud Run/Firebase Hosting), isi `TRUST_PROXY=1` atau jalankan dengan `NODE_ENV=production` agar IP asli terbaca dari `X-Forwarded-For`.
- Kode pengajuan memakai 4 byte acak (8 karakter hex) sehingga lebih sulit ditebak.

## Penyimpanan data

Data disimpan di `data/store.json` (atau folder `PUPITA_DATA_DIR` bila diisi). Folder harus **persisten** dan bisa ditulis. Foto kamar dan bukti pembayaran disimpan di `data/uploads/` dan disajikan lewat `/api/uploads/...`; folder ini juga wajib persisten.

- Lokal dan VPS/Cloud Run dengan disk persisten: aman dipakai.
- Vercel Functions: filesystem read-only, jadi penyimpanan JSON tidak bertahan antar-request/instance. Jangan mengandalkan `vercel.json` untuk data produksi; gunakan host dengan disk persisten atau pindahkan `src/store.js` ke database bersama (mis. Firestore dengan service account) sebelum menerima trafik nyata.
- Sesi penghuni/admin disimpan di memori proses, sehingga pada serverless setiap instance punya sesi sendiri dan token bisa hilang saat restart. Pengguna cukup masuk ulang.

## Deploy backend

Disarankan host yang mendukung proses Node terus-menerus dan disk persisten (Cloud Run + volume, Render, Railway, atau VPS). Isi environment:

```text
NODE_ENV=production
PORT=4000
TRUST_PROXY=1
FRONTEND_ORIGIN=https://puspita-kost.web.app,https://puspita-kost.firebaseapp.com
ADMIN_EMAILS=admin@contoh.com
ADMIN_FIREBASE_UIDS=
ADMIN_PASSWORD=...
FIREBASE_PROJECT_ID=puspita-kost
FIREBASE_API_KEY=...
PUPITA_DATA_DIR=/data
```

`vercel.json` hanya cocok untuk uji coba endpoint stateless; jangan pakai untuk produksi karena alasan penyimpanan di atas.


## Akun penghuni

Penghuni mendaftar sendiri dari situs dengan username (3–20 karakter: huruf, angka, titik, garis bawah, tanda hubung) dan password minimal 8 karakter. Password disimpan sebagai hash scrypt + salt acak; password asli tidak pernah disimpan atau dikirim kembali. Login menghasilkan token sesi berlaku 7 hari di memori, dan percobaan login dibatasi 5 kali per 10 menit per username + IP.

Setiap pengajuan sewa wajib menyertakan token akun dan otomatis terikat ke akun tersebut. Pengajuan sewa juga wajib menyertakan `agreeTerms: true` sebagai bukti calon penyewa menyetujui ketentuan pengajuan sewa; waktu persetujuan disimpan di `termsAcceptedAt`. Alur pembayaran: pengajuan baru berstatus `pending` dengan `paymentStatus: "unpaid"`; penyewa mentransfer sewa lalu mengunggah foto bukti via `POST /api/bookings/:id/payment` sehingga statusnya menjadi `review`; pengelola memverifikasi dan mengonfirmasi pengajuan sewa, lalu status menjadi `confirmed` + `paymentStatus: "paid"` dan kode pengajuan `PK-XXXXXXXX` diterbitkan. Kode akses penghuni hanya muncul di akun setelah pembayaran diverifikasi, dan dipakai untuk serah terima kunci di lokasi. Satu akun hanya boleh memiliki satu pengajuan sewa aktif (`pending`/`confirmed`); pengajuan `cancelled` membebaskan akun untuk pengajuan berikutnya. Pengecekan email/WhatsApp tetap berlaku antar akun untuk mencegah pengajuan ganda dengan identitas berbeda. Pengajuan lama yang dibuat sebelum fitur akun tetap bisa diakses lewat kode pengajuan di menu **Akses penghuni**.

Pertanyaan ke pemilik juga wajib memakai token akun penghuni. Pertanyaan disimpan di `inquiries` dan muncul di tab **Pertanyaan** dashboard admin; pengelola dapat menandainya `answered` atau membukanya lagi. Balasan pengelola bisa dikirim lewat WhatsApp atau disimpan langsung di panel (`reply`/`repliedAt`), lalu tampil di akun penghuni yang bertanya. Info kost (alamat/peta, parkir, catatan fasilitas, rekening pembayaran, peraturan, dan ketentuan pengajuan sewa) disimpan di `kostInfo` dan dapat diubah dari tab **Info Kost**.

## API

| Method | Path | Akses | Kegunaan |
| --- | --- | --- | --- |
| GET | `/health` | Publik | Health check |
| GET | `/api/rooms` | Publik | Katalog kamar |
| POST | `/api/auth/register` | Publik | Daftar akun penghuni (username + password), langsung dapat token |
| POST | `/api/auth/login` | Publik | Tukar username + password dengan token sesi |
| POST | `/api/auth/firebase` | Publik | Tukar Firebase ID token hasil login Google/Facebook dengan token sesi akun penghuni (buat akun otomatis bila belum ada) |
| POST | `/api/auth/logout` | Akun | Cabut token sesi akun |
| GET | `/api/auth/me` | Akun | Profil akun + daftar pengajuan sewa dan pertanyaan miliknya |
| POST | `/api/bookings` | Akun penghuni | Mengajukan sewa kamar (wajib token dan `agreeTerms: true`) |
| POST | `/api/bookings/:id/payment` | Akun penghuni | Unggah foto bukti transfer (JPG/PNG/WebP, maks. 5 MB); status menjadi `review` |
| GET | `/api/kost-info` | Publik | Alamat, kueri peta, parkir, catatan fasilitas, rekening pembayaran, peraturan, ketentuan sewa |
| POST | `/api/inquiries` | Akun penghuni | Kirim pertanyaan ke pemilik kost |
| GET | `/api/guest-info` | Publik | Info pengelola dan catatan check-in (tanpa password Wi-Fi) |
| POST | `/api/guest-access` | Publik | Ambil akses Wi-Fi dengan kode pengajuan yang sudah dikonfirmasi |
| POST | `/api/reports` | Publik | Kirim laporan kendala dengan kode pengajuan |
| GET | `/api/reports?code=...` | Publik | Riwayat laporan dan balasan pengelola untuk kode pengajuan terkonfirmasi |
| POST | `/api/admin/login` | Publik | Tukar email + password dengan token sesi |
| POST | `/api/admin/logout` | Admin | Cabut token sesi |
| GET | `/api/admin/bookings` | Admin | Daftar pengajuan sewa |
| PATCH | `/api/admin/bookings/:id` | Admin | Ubah status ke `confirmed` atau `cancelled`; konfirmasi menandai pembayaran `paid` dan menerbitkan kode pengajuan, pembatalan membebaskan kamar, dan pengajuan yang batal bisa dikonfirmasi lagi |
| GET | `/api/admin/rooms` | Admin | Daftar kamar untuk pengelolaan |
| PATCH | `/api/admin/rooms/:id` | Admin | Ganti URL gambar kamar (HTTPS) atau status ketersediaan |
| POST | `/api/admin/rooms/:id/image` | Admin | Unggah foto kamar langsung (JPG/PNG/WebP, maks. 5 MB) |
| GET | `/api/admin/notifications` | Admin | Ringkasan badge notifikasi (termasuk `pendingPayments`) |
| GET | `/api/admin/reports` | Admin | Daftar laporan kendala lengkap dengan kontak pelapor |
| PATCH | `/api/admin/reports/:id` | Admin | Tandai selesai/diabaikan atau simpan balasan panel (otomatis `resolved`) |
| GET | `/api/admin/inquiries` | Admin | Daftar pertanyaan calon penyewa |
| PATCH | `/api/admin/inquiries/:id` | Admin | Tandai pertanyaan `answered`/`open` atau simpan balasan panel (otomatis `answered`) |
| GET | `/api/admin/kost-info` | Admin | Ambil info kost untuk diedit |
| PUT | `/api/admin/kost-info` | Admin | Simpan alamat, kueri peta, parkir, catatan fasilitas, rekening pembayaran, peraturan, ketentuan sewa |
| PUT | `/api/admin/guest-info` | Admin | Perbarui info pengelola dan Wi-Fi |

Endpoint admin memeriksa header `Authorization: Bearer <token>` terhadap sesi yang tercatat. Pengajuan sewa baru wajib menyertakan token akun penghuni dan berstatus `pending` tanpa kode. Penyewa mengunggah bukti pembayaran agar `paymentStatus` menjadi `review`; saat admin mengonfirmasi, pembayaran ditandai `paid`, kode akses terbit, dan kamar otomatis ditandai terisi. Admin dapat mengubah status kamar langsung dari tab **Kamar**. Membatalkan pengajuan sewa yang sudah dikonfirmasi otomatis membebaskan kamar lagi, dan pengajuan tersebut bisa dikonfirmasi ulang selama kamar belum dipakai pengajuan lain. Laporan kendala menyertakan kontak pelapor (diambil dari pengajuan sewa) agar admin bisa membalas lewat WhatsApp; balasan yang disimpan di panel tampil di menu **Akses penghuni** milik pelapor.

## Deploy frontend

Frontend bisa di-deploy ke Firebase Hosting (`Frontend/firebase.json`) atau host statis lain. Set `VITE_API_URL` ke URL backend + `/api`, lalu tambahkan domain hosting tersebut ke `FRONTEND_ORIGIN` backend. Panduan lengkap ada di [`Frontend/README.md`](../Frontend/README.md).
