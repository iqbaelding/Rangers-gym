# Rangers Camp & Boxing Gym — Versi Statis

Versi HTML + CSS + JavaScript dari website gym (CodeIgniter 4), tanpa PHP dan tanpa MySQL,
jadi bisa langsung dihosting di **GitHub Pages**.

## Cara pasang di GitHub Pages

1. Buat repository baru di GitHub (misalnya `gym-rangers`).
2. Upload **seluruh isi folder ini** (bukan folder pembungkusnya) ke repository, sehingga
   `index.html` berada di paling luar.
3. Buka **Settings → Pages**.
4. Pada *Build and deployment*, pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
5. Tunggu 1–2 menit. Website bisa dibuka di `https://USERNAME.github.io/gym-rangers/`.

Bisa juga dibuka langsung di komputer dengan klik dua kali `index.html` (atau `login.html`).

## Akun demo

| Peran  | Email                  | Password    |
|--------|------------------------|-------------|
| Admin  | admin@rangersgym.com   | admin123    |
| Member | raka@gymmail.com       | member123   |
| Member | siti@gymmail.com       | member123   |

Admin masuk ke Dashboard Member (`index.html`), member masuk ke `portal-member.html`.

## Hak akses

- **Admin saja:** Dashboard (`index.html`), Filter Paket, Registrasi Member, Edit Member, dan semua halaman Jadwal Trainer.
- **Member saja:** `portal-member.html`.
- Belum login -> diarahkan ke `login.html`. Salah peran -> diarahkan ke halaman miliknya sendiri dengan pesan "Anda tidak memiliki akses ke halaman tersebut."
- Admin punya tombol **Logout** di pojok kanan atas.

## Daftar halaman

| File                    | Asal di CodeIgniter            |
|-------------------------|--------------------------------|
| `login.html`            | `Views/auth/login.php`         |
| `index.html`            | `Views/member/dashboard.php`   |
| `member-create.html`    | `Views/member/create.php`      |
| `member-edit.html?id=1` | `Views/member/edit.php`        |
| `portal-member.html`    | `Views/member/portal.php`      |
| `jadwal-trainer.html`, `jadwal-create.html`, `jadwal-edit.html?id=1` | `Views/jadwal/*` |

Layout (`Views/member/layout.php`) dibuat ulang di `js/app.js` (fungsi `mountLayout`).

## Penting: soal data

- Tidak ada server/database. Data member, jadwal, pembayaran, dan akun disimpan di
  **localStorage browser** masing-masing pengunjung. Jadi data yang ditambah/diedit/dihapus
  hanya terlihat di browser itu dan tidak dibagikan ke orang lain.
- Data awal adalah **contoh** (ada di fungsi `seed()` di `js/app.js`). Silakan ganti
  isinya dengan data asli.
- Untuk mengembalikan data ke kondisi awal, buka `login.html?reset=1`.
- Password disimpan apa adanya di JavaScript, jadi **jangan dipakai untuk data sungguhan**.
  Pembatasan akses di versi statis hanya mengatur alur halaman, bukan keamanan sungguhan (orang yang paham bisa mengakalinya lewat developer tools). Jika butuh keamanan nyata
  dan data bersama, website tetap perlu backend (PHP/CI4 + database).

## Mengganti gambar background login

Ganti file `images/gym.jpg` dengan gambar lain (nama file sama), atau ubah
`url('images/gym.jpg')` di bagian `<style>` pada `login.html`.
