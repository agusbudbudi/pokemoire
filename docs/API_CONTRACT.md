# Kontrak API Katalog (phase 2)

Frontend sudah siap. Untuk pindah dari JSON statis ke backend admin:

1. Implementasikan endpoint di bawah (bentuk data = `Card` di `src/lib/catalog/types.ts`).
2. Set env: `CATALOG_SOURCE=api`, `CATALOG_API_URL`, `CATALOG_API_KEY` (opsional), `CATALOG_IMAGE_HOSTS`, `REVALIDATE_SECRET`.
3. Setiap admin create/update/delete lot, backend memanggil `POST {SITE}/api/revalidate`.

Tidak ada komponen UI yang perlu diubah. Adapter-nya: `src/lib/catalog/adapters/api.ts`.

## Endpoint baca (dipanggil frontend, server-side)

Semua respons JSON. Header `Authorization: Bearer <CATALOG_API_KEY>` dikirim kalau key di-set.

| Method | Path | Respons | Catatan |
|---|---|---|---|
| GET | `/cards?{query}` | `CatalogResult` | Hanya status `available` & `booked` |
| GET | `/cards/{slug}` | `Card` / 404 | Semua status kecuali `draft` |
| GET | `/cards/slugs` | `string[]` | Slug semua lot non-draft |
| GET | `/cards/featured?limit=4` | `Card[]` | `featured = true`, listed, urut `lotNumber` |
| GET | `/cards/hero` | `Card[]` (maks 3) | `heroOrder` terisi, urut `heroOrder` |
| GET | `/cards/{id}/related?limit=4` | `Card[]` | Era sama, listed, bukan dirinya |
| GET | `/cards/sitemap` | `{ slug, updatedAt, image? }[]` | Semua lot non-draft, untuk sitemap.xml |
| GET | `/cards/by-ids?ids=c_001,c_002` | `Card[]` | Validasi keranjang. Semua status kecuali `draft`; id tak dikenal diabaikan |

### Query `/cards`

Nama parameter sama dengan URL katalog publik (lihat `PARAM` di `src/lib/catalog/query.ts`). Multi-nilai dipisah koma; dalam satu grup = OR, antar grup = AND.

| Param | Nilai |
|---|---|
| `q` | teks bebas: nama, set, varian, nomor kartu, tahun, "lot 001" |
| `era` | `vintage`, `modern` |
| `tipe` | `fire`, `water`, `lightning`, `psychic`, `grass`, `fighting`, `darkness`, `metal`, `dragon`, `colorless` |
| `kondisi` | `graded`, `NM`, `LP`, `MP`, `HP`, `DMG`, `sealed` |
| `harga` | `lt-1jt` (< 1jt), `1-5jt` (1jt–5jt inklusif), `gt-5jt` (> 5jt) |
| `kategori` | `single`, `holo-rare`, `sealed` |
| `urut` | `lot` (default), `price-asc`, `price-desc`, `newest` |
| `hal` | halaman, mulai 1 |
| `pageSize` | default 24 |

Semantik acuan: `applyQuery()` di `src/lib/catalog/filter.ts`.

```json
{ "items": [Card], "total": 42, "page": 1, "pageSize": 24,
  "facets": { "era": { "vintage": 5, "modern": 4 }, "type": { "fire": 1, ... }, "condition": {...}, "price": {...}, "category": {...} } }
```

`facets` opsional tapi disarankan: jumlah lot per opsi filter, dihitung dengan filter grup **lain** tetap aktif (acuan: `computeFacets()` di `filter.ts`). Tanpa `facets`, sidebar tampil tanpa angka.

## Endpoint admin (dipanggil admin panel `/admin`, mode `CATALOG_SOURCE=api`)

Header `Authorization: Bearer <ADMIN_API_KEY>` (fallback `CATALOG_API_KEY`). Implementasi acuan: `src/lib/admin/store/file.ts` + `rules.ts`.

| Method | Path | Body | Respons |
|---|---|---|---|
| GET | `/admin/cards` | | `Card[]` semua status termasuk draft |
| GET | `/admin/cards/{id}` | | `Card` / 404 |
| POST | `/admin/cards` | `CardInput` (Card tanpa id/createdAt/updatedAt) | 201 `Card` |
| PUT | `/admin/cards/{id}` | `CardInput` | `Card` / 404 |
| PATCH | `/admin/cards/{id}` | `{ "status": "sold" }` | `Card` / 404 |
| DELETE | `/admin/cards/{id}` | | 204 / 404 |

Aturan server:
- `slug` / `lotNumber` bentrok → `409 { "field": "slug" | "lotNumber", "message": "..." }`
- Mengisi `heroOrder` N mengosongkan `heroOrder` N di lot lain.
- `updatedAt` diperbarui tiap perubahan.

Admin panel sudah meng-expire cache frontend sendiri setelah menyimpan; backend cukup memanggil `/api/revalidate` kalau data diubah dari luar admin panel.

## Revalidate cache frontend

```
POST {SITE}/api/revalidate
Authorization: Bearer <REVALIDATE_SECRET>
Content-Type: application/json

{}                         -> refresh seluruh katalog
{ "slug": "lot-001-..." }  -> refresh satu lot saja
```

Ubah harga/status/featured/hero = kirim `{}` (berpengaruh ke beranda & daftar). Ubah deskripsi/foto saja = cukup kirim slug.

## Keranjang & order

Phase 1: keranjang disimpan di localStorage browser (`src/lib/cart/store.ts`, key `pokemoire.cart.v1`).
Item menyimpan snapshot harga/status saat dimasukkan, jadi bisa basi kalau admin mengubah data.
Checkout membuka WhatsApp berisi semua lot dalam satu pesan.

Phase 2 (opsional), validasi + tahan stok sebelum membuka WhatsApp:

```
POST /orders   body: CheckoutRequest (src/lib/booking/whatsapp.ts)
  { "items": [{ "cardId": "c_001", "qty": 1 }], "name": "...", "city": "...", "shipping": "Ekspedisi", "address": "...", "note": "..." }
  // address wajib saat shipping = "Ekspedisi", kosong saat "COD / ketemuan"
-> 201 { "id": "...", "expiresAt": "...", "items": [Card], "total": 13150000 }
     lalu set status lot = booked (stok habis)
-> 409 { "unavailable": ["c_001"] }  kalau ada lot yang sudah booked/sold/stok kurang
```

Titik sambungnya sudah ditandai di `onSubmit` `src/components/cart/CheckoutView.tsx`.
Saat 409, frontend sebaiknya menghapus/menandai item tsb di keranjang.

## Catatan untuk form admin

- `slug` unik, disarankan `lot-{nomor 3 digit}-{nama}-{set}`; jangan diubah setelah publish (link lama putus).
- `lotNumber` unik, integer.
- `price` integer Rupiah.
- `nameAccent` = akhiran nama yang ditulis miring di judul (mis. "Holo"); harus persis akhiran `name`.
- `images.front/back/slab` = URL https dari host yang ada di `CATALOG_IMAGE_HOSTS`. Kosong = placeholder warna tipe energi.
- `condition` salah satu dari:
  - `{ "kind": "raw", "grade": "NM" }`
  - `{ "kind": "graded", "company": "PSA", "grade": "8", "label": "NM-MT", "certNumber": "12345678" }`
  - `{ "kind": "sealed" }`
- `heroOrder` 1–3 untuk tiga kartu hero beranda; kosongkan untuk lot lain.

## Event (section "Event terdekat" di beranda)

Bentuk data = `StoreEvent` di `src/lib/events/types.ts`. Sumber mengikuti `CATALOG_SOURCE` yang sama dengan katalog:

| Sumber | Data event |
|---|---|
| `static` | `src/data/events.json` (edit file + redeploy) |
| `local` | file `data/events.json` (env `EVENTS_FILE`), dikelola admin panel; belum ada → seed |
| `api` | `GET /events?after=<ISO now>&limit=12` → `StoreEvent[]` |

Aturan tampil (acuan: `memoryEvents()` di `src/lib/events/adapters/static.ts`):
- hanya `status: "published"`
- disembunyikan otomatis setelah berakhir (`endDate`, atau `startDate`; tanggal tanpa jam = sampai 23.59 WIB)
- urut `order` (kecil dulu), lalu `startDate`

Field penting untuk form admin:
- `image`: banner **4:5 (feed Instagram)**, ideal 1080×1350, min. 640×800. Kosong = ilustrasi bawaan sesuai `kind`.
- `kind`: `tournament` | `meetup` | `promo` | `release` | `other` (label & ilustrasi di `src/lib/events/format.ts`)
- `startDate` / `endDate`: ISO 8601, pakai zona `+07:00` kalau ada jam.
- `cta`: `{ label, href }`, href internal (`/katalog?...`) atau https. Kosong = tombol "Daftar via WhatsApp" dengan pesan otomatis.

Setelah event diubah dari luar admin panel: `POST /api/revalidate` dengan body `{ "tag": "events" }`. Admin panel sudah meng-expire cache sendiri.

### Endpoint admin event (mode `api`)

Header sama dengan endpoint admin lot. Implementasi acuan: `src/lib/admin/store/events.ts`.

| Method | Path | Body | Respons |
|---|---|---|---|
| GET | `/admin/events` | | `StoreEvent[]` semua status, termasuk yang sudah lewat |
| GET | `/admin/events/{id}` | | `StoreEvent` / 404 |
| POST | `/admin/events` | `EventInput` (StoreEvent tanpa id/createdAt/updatedAt) | 201 `StoreEvent` |
| PUT | `/admin/events/{id}` | `EventInput` | `StoreEvent` / 404 |
| PATCH | `/admin/events/{id}` | `{ "status": "published" }` | `StoreEvent` / 404 |
| DELETE | `/admin/events/{id}` | | 204 / 404 |

`slug` bentrok → `409 { "message": "..." }`.
