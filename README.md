# Pokémoire

Landing + katalog e-commerce kartu Pokémon. Booking lewat WhatsApp, tanpa akun.

**Phase 1 (sekarang):** tanpa backend. Isi katalog dari `src/data/cards.json`.
**Phase 2:** isi katalog dikelola dari admin panel di `/admin` (login password), data di Turso, foto di Vercel Blob. Lihat bagian "Admin panel" di bawah dan [docs/API_CONTRACT.md](docs/API_CONTRACT.md).

## Jalankan

```bash
cp .env.example .env.local   # isi nomor WA, IG, kota
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
```

## Halaman

| Route | Isi |
|---|---|
| `/` | Hero 3 kartu, kategori, lot pilihan, cara booking, wishlist |
| `/katalog` | Cari, filter (era, kategori, tipe, kondisi, harga), urutkan, grid/ledger. State filter di URL. |
| `/katalog/[slug]` | Foto depan/belakang/slab, spesifikasi, Masukkan Keranjang / Booking Sekarang |
| `/keranjang` | Daftar lot + slip booking multi-lot → satu pesan WhatsApp. Keranjang disimpan di localStorage. |

## Admin panel (phase 2)

| Route | Isi |
|---|---|
| `/admin` | Ringkasan: jumlah lot per status, nilai stok, slot hero, lot pilihan, terakhir diubah |
| `/admin/lot` | Tabel semua lot (termasuk draft), cari, saring status, ganti status langsung |
| `/admin/lot/baru` | Tambah lot (default Draft) |
| `/admin/lot/[id]` | Edit lot, hapus lot |
| `/admin/event` | Event mendatang & yang sudah lewat, ganti status Draft/Tayang langsung |
| `/admin/event/baru`, `/admin/event/[id]` | Tambah / edit / hapus event (section "Event terdekat" di beranda) |
| `/admin/masuk` | Login admin (password dari `ADMIN_PASSWORD`) |

### Env

| Env | Nilai | Efek |
|---|---|---|
| `CATALOG_SOURCE` | `static` (default) | Admin read-only, data dari `src/data/cards.json` |
| | `db` | **Disarankan untuk Vercel.** Admin menulis ke Turso (libSQL). Lokal tanpa `TURSO_DATABASE_URL` → file `data/pokemoire.db` |
| | `local` | Admin menulis ke `data/catalog.json` (dibuat dari seed saat simpan pertama), situs membaca file yang sama |
| | `api` | Admin menulis ke backend (`/admin/cards`, lihat API_CONTRACT) |
| `TURSO_DATABASE_URL` | `libsql://…` | Database Turso (mode `db`) |
| `TURSO_AUTH_TOKEN` | token | Token Turso (mode `db`) |
| `BLOB_READ_WRITE_TOKEN` | token | Aktifkan tombol **Upload foto** di form admin (Vercel Blob). Otomatis terisi saat Blob store dihubungkan ke project |
| `CATALOG_FILE` | path | Lokasi file lot untuk mode `local`, default `data/catalog.json` |
| `EVENTS_FILE` | path | Lokasi file event untuk mode `local`, default `data/events.json` |
| `ADMIN_PASSWORD` | string | Password login admin. **Kalau di-set, login otomatis aktif** (dev maupun production). Mengganti nilai ini mengeluarkan semua sesi. |
| `ADMIN_SESSION_SECRET` | string acak | Opsional. Kunci tanda tangan cookie sesi; default pakai `ADMIN_PASSWORD`. |
| `ADMIN_AUTH` | `password` | Wajib login. Default kalau `ADMIN_PASSWORD` ada |
| | `none` | Admin terbuka tanpa login. Default saat `next dev` tanpa password |
| | `disabled` | `/admin` = 404. Default saat production tanpa password |
| `ADMIN_API_KEY` | token | Bearer untuk endpoint admin di mode `api` (fallback `CATALOG_API_KEY`) |

Pakai lokal: `CATALOG_SOURCE=db npm run dev` (SQLite file lokal, tanpa akun Turso) lalu buka http://localhost:3000/admin.

> ⚠️ Production tanpa `ADMIN_PASSWORD`: admin otomatis mati. Jangan set `ADMIN_AUTH=none` di production, siapa pun yang tahu URL bisa mengubah katalog.
>
> Mode `local` butuh disk yang persisten (VPS / `next start`). Di Vercel pakai `db`.

### Turso + Blob (production di Vercel)

1. Buat database di Turso (Vercel Marketplace atau turso.tech), ambil URL + token → set `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `CATALOG_SOURCE=db` di Vercel env.
2. Vercel → Storage → Create **Blob** → connect ke project (mengisi `BLOB_READ_WRITE_TOKEN`).
3. Redeploy. Koneksi pertama membuat tabel otomatis dan mengisi **sekali** dari `src/data/cards.json` + `events.json` (ditandai di tabel `meta`; hapus semua lot tidak memicu seed ulang).

Skema: `src/lib/db/client.ts`. Tiap lot/event disimpan utuh sebagai JSON di kolom `data`; `slug`, `lot_number`, `hero_order` disalin ke kolom ber-UNIQUE. Filter katalog tetap di memori (katalog kecil) lalu di-cache `'use cache'`. `docs/schema.sql` (Postgres) hanya acuan untuk mode `api`.

Upload foto: browser mengecilkan foto >1,5 MB ke maks 1600 px WebP, lalu Server Action menyimpan ke Blob (maks 4 MB).

### Login

Satu password bersama, set di Vercel → Project → Settings → Environment Variables: `ADMIN_PASSWORD` (pakai password panjang & acak). Redeploy setelah mengubahnya.

- Login di `/admin/masuk` → cookie `pm_admin` (httpOnly, HMAC-SHA256, berlaku 7 hari). Tombol **KELUAR** di sidebar.
- `src/lib/admin/session.ts` → buat/verifikasi token (Web Crypto, jalan di Proxy & server).
- `src/lib/admin/gate.ts` → Proxy redirect `/admin/*` tanpa sesi valid ke `/admin/masuk?next=…`.
- `src/lib/admin/auth.ts` → `requireAdmin()` memverifikasi ulang di setiap halaman **dan** Server Action.
- Salah password diperlambat 0,8 dtk. Belum ada rate limit per-IP; kalau perlu, pasang aturan rate limit di Vercel Firewall untuk `/admin/masuk`.

### Struktur

```
src/app/(site)/            halaman publik (layout dengan header/footer)
src/app/admin/(panel)/     admin panel (layout sidebar)
src/app/admin/masuk/       halaman login + login/logout actions
src/app/admin/actions.ts   Server Actions lot
src/lib/admin/store/       AdminCardStore + AdminEventStore: file (local) | static (read-only) | api
src/lib/admin/form.ts      parsing + validasi form lot
src/lib/admin/event-form.ts  parsing + validasi form event (tanggal/jam WIB)
src/components/admin/      CardForm, StatusSelect, DeleteCardButton, ...
```

Setelah simpan, admin memanggil `updateTag('catalog')` jadi situs publik langsung ter-update tanpa `/api/revalidate`.

## Mengubah isi katalog (phase 1)

Edit `src/data/cards.json` lalu redeploy. Field per lot didokumentasikan di `src/lib/catalog/types.ts` dan bagian "Catatan untuk form admin" di `docs/API_CONTRACT.md`.

- `featured: true` → tampil di "Lot pilihan" beranda (4 pertama)
- `heroOrder: 1|2|3` → tampil di hero beranda
- `status`: `available` | `booked` (tampil, booking ditutup) | `sold` (hilang dari katalog) | `draft` (tersembunyi)
- Foto: taruh di `public/cards/...` lalu isi `images.front` = `/cards/...`. Kosong = placeholder warna tipe energi.

## Arsitektur data

```
UI (Server Components)
  └─ src/lib/catalog/index.ts      'use cache' + cacheTag('catalog')
       └─ CatalogRepository        src/lib/catalog/repository.ts
            ├─ staticCatalog       JSON  (CATALOG_SOURCE=static, default)
            ├─ dbCatalog           Turso (CATALOG_SOURCE=db)
            ├─ localCatalog        file  (CATALOG_SOURCE=local)
            └─ apiCatalog          HTTP  (CATALOG_SOURCE=api)
```

- Filter/sort/paginate jalan di server dari URL params, jadi pindah ke API tidak mengubah UI.
- `POST /api/revalidate` untuk dipanggil admin setelah data berubah.
- Lot baru dari admin yang belum ada saat build tetap bisa dibuka (dirender on-demand lalu di-cache).
- Draft skema DB: `docs/schema.sql`.

## Stack

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, TypeScript.
Font: Fraunces, Instrument Sans, IBM Plex Mono, Caveat.
