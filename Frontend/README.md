# Puspita-Kost — Frontend

Website pengajuan sewa kos berbahasa Indonesia, dibuat dengan React dan Vite.

## Menjalankan di komputer

1. Pastikan Node.js 20 atau lebih baru tersedia.
2. Salin `.env.example` menjadi `.env`, lalu isi `VITE_FIREBASE_*` dari Firebase Console (Project settings > Your apps > Web app).
3. Dari folder ini jalankan `npm install`, kemudian `npm run dev`.
4. Di terminal lain, masuk ke folder `..\Backend`, jalankan `npm install`, lalu `npm run dev`.
5. Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`). Panel admin ada di `/admin.html`.

Halaman kamar tetap menampilkan contoh saat API belum berjalan. Pengajuan sewa dan pertanyaan ke pemilik membutuhkan backend aktif dan akun penghuni (daftar/masuk dengan username + password), sehingga permintaan tersimpan dan terikat ke akun tersebut. Data kamar, akun, pengajuan sewa, pertanyaan, dan info kost tersimpan pada file `Backend\data\store.json`.

## Mode demo (tanpa backend)

Mode demo dipakai untuk memperlihatkan situs ke calon mitra tanpa menjalankan backend atau Firebase. Seluruh API disimulasikan di browser dan data contoh disimpan di `localStorage`, jadi tombol pengajuan, pembayaran, verifikasi admin, laporan, dan pertanyaan tetap bisa dicoba.

1. Jalankan `npm run dev:demo`, lalu buka URL Vite (`/admin.html` untuk panel admin).
2. Untuk membuat versi statis: `npm run build:demo`, lalu unggah isi folder `dist/` ke hosting statis apa pun.
3. Akun demo ditampilkan pada banner di atas halaman:

| Peran | Akun |
| --- | --- |
| Penghuni | `penghuni.demo` / `demo1234` |
| Admin | `admin@puspita-kost.demo` / `demo123` |
| Kode akses penghuni | `PK-DEMO1234` |

Foto kamar pada mode demo berupa placeholder teks "Contoh foto kamar"; foto asli bisa diunggah dari tab **Kamar** di panel admin. Tombol **Reset data** pada banner mengembalikan seluruh data demo ke kondisi awal.

Pengaturan mode ada di `.env.demo` (`VITE_DEMO_MODE=true`); Firebase sengaja dikosongkan agar panel admin memakai login demo lokal.

## Fitur

- Katalog kamar dengan filter "Semua kamar" dan "Kamar kosong" (tanpa kolom pencarian).
- Status kamar kosong/terisi yang terlihat pelanggan; kamar yang terisi tidak bisa diajukan.
- Akun penghuni: daftar dan masuk dengan username + password. Pengajuan sewa otomatis tercatat di akun, dan satu akun hanya bisa memiliki satu pengajuan aktif.
- Login/daftar akun penghuni juga bisa dengan **Google** atau **Facebook** lewat Firebase Authentication. Tombol sosial muncul otomatis bila `VITE_FIREBASE_*` terisi; akun dibuat otomatis dari email provider dan langsung bisa memakai fitur pengajuan sewa.
- Sesi penghuni tersimpan di perangkat sehingga pengguna tidak perlu masuk ulang setiap membuka situs; token dibuang otomatis bila sudah tidak berlaku.
- Pengajuan sewa: kontak, tanggal masuk, durasi, catatan, tampilan ketentuan pengajuan sewa, dan persetujuan wajib sebelum dikirim. Setelah pengajuan dikirim, penyewa mentransfer sewa dan mengunggah foto bukti pembayaran di akun; kode akses baru terbit setelah pengelola memverifikasi pembayaran. Kode tersebut dipakai untuk membuka akses fasilitas penghuni (Wi-Fi, serah terima kunci, laporan kendala).
- Dialog pengajuan sewa punya dua pilihan: **Ajukan sewa** atau **Tanya pemilik** (pertanyaan untuk kamar tersebut, tanpa perlu membuka menu lain).
- Tanya pemilik: pertanyaan wajib login, masuk ke kotak pesan admin, lalu dibalas lewat WhatsApp atau langsung dari panel admin.
- Spesifikasi kamar: tipe kamar, fasilitas kamar, fasilitas kamar mandi, catatan fasilitas, dan fasilitas parkir.
- Bagian Info Kost: peta lokasi Google Maps, fasilitas parkir, catatan fasilitas, rekening pembayaran, peraturan kost, dan ketentuan pengajuan sewa.
- Dashboard admin untuk verifikasi pembayaran dan konfirmasi/batal pengajuan sewa (pengajuan yang batal bisa dikonfirmasi lagi), melihat bukti transfer yang diunggah penyewa, mengubah ketersediaan kamar, mengunggah foto kamar langsung dari perangkat (JPG/PNG/WebP, maks. 5 MB), membalas laporan kendala dan pertanyaan lewat WhatsApp atau langsung dari panel (balasan tampil di menu Akses penghuni / akun penghuni), serta menyunting Info Kost.
- Animasi masuk dari bawah dan animasi saat menggulir halaman, dengan dukungan preferensi reduced motion.
- Login admin memakai Firebase Authentication. Backend memverifikasi ID token dan hanya mengizinkan email yang ada di `ADMIN_EMAILS`. Token tidak disimpan di `localStorage`; sesi dipegang Firebase SDK dan token diperbarui otomatis setiap request.
- Bila `VITE_FIREBASE_*` kosong, login admin jatuh ke password lokal backend (`ADMIN_EMAILS` + `ADMIN_PASSWORD`) untuk pengembangan.
- Situs pelanggan hanya untuk melihat kamar, bertanya, dan mengajukan sewa. Panel admin tidak ditautkan dari situs pelanggan dan diakses langsung melalui `/admin.html`.

Foto kamar memakai gambar placeholder Unsplash sampai admin mengunggah foto sendiri dari dashboard. Foto kamar dan bukti pembayaran unggahan disimpan backend di `Backend\data\uploads` dan disajikan lewat `/api/uploads/...`, jadi folder data backend harus persisten.

## Mengaktifkan login Google dan Facebook

Kode frontend dan backend sudah siap; provider tinggal diaktifkan di Firebase Console. Gunakan project Firebase yang sama dengan login admin.

**1. Google**

1. Firebase Console → **Authentication** → **Sign-in method** → **Google**.
2. Aktifkan, pilih email dukungan, lalu **Save**.
3. Di Google Cloud Console → **OAuth consent screen**, isi nama aplikasi dan email dukungan. Selama status masih *Testing*, hanya email yang didaftarkan sebagai test user yang bisa login; publikasikan bila sudah siap.

**2. Facebook**

1. Buat aplikasi di [developers.facebook.com](https://developers.facebook.com) dengan tipe **Consumer / Authenticate and request data from users**.
2. Tambahkan produk **Facebook Login** → **Settings**. Isi **Valid OAuth Redirect URIs** dengan `https://<FIREBASE_AUTH_DOMAIN>/__/auth/handler`, mis. `https://puspita-kost.firebaseapp.com/__/auth/handler` (sesuaikan `VITE_FIREBASE_AUTH_DOMAIN`).
3. Salin **App ID** dan **App Secret** dari **App settings → Basic**, lalu tempel di Firebase Console → **Authentication** → **Sign-in method** → **Facebook** → **Save**.
4. Pastikan izin `email` tetap aktif di Facebook Login (dibutuhkan backend untuk membuat akun).
5. Selama aplikasi Facebook berstatus **Development**, hanya akun Admin/Developer/Tester aplikasi yang bisa login — tambahkan akun uji di **App roles**, atau ajukan **Live** untuk publik (perlu URL kebijakan privasi dan instruksi hapus data).

**3. Domain dan server**

1. Firebase Console → **Authentication** → **Settings** → **Authorized domains**: pastikan `localhost` dan domain produksi (mis. `puspita-kost.web.app`) terdaftar.
   - Tulis **hanya nama host** tanpa `http://`, port, path, atau garis miring di akhir: benar `localhost`, `puspita-kost.web.app`; salah `http://localhost:5173`.
   - Satu domain per entri dan harus di project `puspita-kost` (sesuai `VITE_FIREBASE_PROJECT_ID`). `www.domain.com` dan `domain.com` dihitung berbeda.
   - Jika membuka situs lewat IP (mis. `127.0.0.1`, `192.168.1.10`) atau nama host lain, tambahkan IP/host itu juga; hanya `localhost` yang terdaftar otomatis.
   - Perubahan Authorized domains kadang butuh beberapa menit untuk berlaku. Muat ulang halaman (atau coba jendela incognito) setelah menambahkan.
2. Pastikan `Backend/.env` berisi `FIREBASE_PROJECT_ID` dan `FIREBASE_API_KEY` (atau `VITE_FIREBASE_API_KEY`), karena backend memverifikasi token lewat Identity Toolkit.
3. Login sosial berjalan lewat pop-up. Bila browser memblokir pop-up, izinkan pop-up untuk situs lalu coba lagi.

Akun sosial yang dibuat otomatis memakai nama depan email sebagai username (ditambah angka bila sudah dipakai). Email provider yang terverifikasi dan sudah terdaftar sebagai akun lama akan ditautkan otomatis; email tak terverifikasi tidak ditautkan demi keamanan akun.

## Deploy ke Firebase Hosting

Konfigurasi hosting sudah tersedia di `firebase.json` dan `.firebaserc` (project `puspita-kost`).

1. Login sekali dengan `npx firebase-tools login`.
2. Isi `.env` produksi: `VITE_API_URL=https://<domain-backend>/api` dan `VITE_FIREBASE_*`.
3. Jalankan `npm run deploy` (build lalu deploy `dist/` ke Firebase Hosting).
4. Di backend, tambahkan domain hosting (mis. `https://puspita-kost.web.app` dan `https://puspita-kost.firebaseapp.com`) ke `FRONTEND_ORIGIN`.
5. Pastikan akun Firebase yang dipakai login admin emailnya tercantum di `ADMIN_EMAILS` backend.

`firebase.json` sudah memasang header keamanan dasar, cache panjang untuk aset ber-hash, dan `no-cache` untuk HTML.
