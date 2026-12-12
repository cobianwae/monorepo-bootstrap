# CR-102 — PermissionMatrix: baris tree modul → aksi

**Status:** approved (ditetapkan user 2026-12-12: "kerjain deh tuh crnya")
**Sumber:** diskusi use case user 2026-12-12 (modul permission yang punya anak aksi)
**Ref:** `packages/ui/src/components/data-display/permission-matrix.tsx`, `packages/ui/src/components/data-display/permission-matrix-types.ts`, `apps/showcase/src/app/(docs)/patterns/permission-matrix/` (CR-100)

## Konteks

Model `PermissionMatrix` saat ini datar: `roles` menjadi kolom dan `resources` menjadi baris, dengan nilai `value[role][resource]`. Di demo, `Articles` (modul) dan `Delete` (aksi) duduk sejajar sebagai resource yang setara, padahal izin nyata selalu berbentuk pasangan **modul × aksi** — `Articles · Delete` berbeda dari `Users · Delete`. Tanpa hierarki, daftar untuk 10 modul × 4 aksi menjadi 40 baris datar tanpa struktur, tanpa kemampuan melipat, dan dengan label aksi yang ambigu antar-modul.

CR ini mengusulkan dukungan **baris tree dua tingkat** (modul → aksi) di komponen `@ds/ui`, ditambah demo strukturnya di halaman showcase. Ini perubahan API publik komponen (tambahan prop opsional), jadi wajib persetujuan user sebelum implementasi.

## Temuan

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `permission-matrix-types.ts:21–24`, `demo-data.ts:12–21` | `PermissionResource` hanya `{ id, label }`; tidak ada cara menyatakan bahwa `Read/Create/Update/Delete` adalah anak dari sebuah modul. Konsumen terpaksa mem-flatten label (`Articles · Read`) dan kehilangan struktur, pengelompokan, dan kemampuan collapse. | Tambahkan relasi induk opsional pada resource; modul dirender sebagai baris grup yang dapat dibuka/tutup, aksi sebagai baris anak terindentasi. |
| 2 | major | `permission-matrix.tsx` (semantik grid) | Grid datar tidak punya agregat per modul: tidak ada cara melihat/mengubah "semua aksi Editor di Articles" dalam satu sel tri-state, padahal simbol `◐` (sebagian) untuk agregat kolom/baris sudah ada. | Baris modul membawa sel agregat tri-state per role (turunan dari aksi anak); header baris modul men-toggle modul untuk semua role. |
| 3 | minor | `permission-matrix.tsx` (keyboard/a11y) | Navigasi grid saat ini (panah, Home/End) tidak mengenal expand/collapse; hierarki baris menuntut semantik treegrid. | Naikkan ke pola treegrid: `aria-level`, `aria-expanded`, panah Kiri/Kanan untuk tutup/buka grup, fokus berpindah ke baris induk bila anak yang terfokus dilipat. |

## Perubahan yang Diusulkan

Hanya di `packages/ui/src/components/data-display/permission-matrix*` dan demo `apps/showcase/src/app/(docs)/patterns/permission-matrix/`. Tanpa token atau dependency baru; tanpa perubahan breaking (resource tanpa induk berperilaku persis seperti sekarang).

File:

- `packages/ui/src/components/data-display/permission-matrix-types.ts` — `PermissionResource` bertambah field opsional untuk relasi induk (lihat Keputusan #1); nilai `PermissionValue`, `PermissionDiff`, dan tanda tangan `onValueChange` tidak berubah.
- `packages/ui/src/components/data-display/permission-matrix.tsx` — render baris grup + anak, agregat tri-state per modul, expand/collapse, navigasi treegrid, validasi struktur (induk tidak ditemukan / siklus / kedalaman berlebih → state error yang sudah ada).
- `packages/ui/src/components/data-display/permission-matrix.test.tsx` — test tree: agregat modul, collapse, keyboard treegrid, diff hanya daun, locked per daun.
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/_lib/demo-data.ts` — dataset modul (Articles, Users, Billing × Read/Create/Update/Delete).
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.tsx` + `page.test.tsx` — kontrol struktur `Flat | Module tree` pada demo dan catatan pola di section bawah demo.

### Mock tampilan

Role tetap kolom; modul menjadi baris grup, aksi menjadi baris anak:

```text
                    Admin    Editor   Writer   Viewer
▾ Articles            ◐        ◐       ☐       ☐
    Read              ☑        ☑       ☑       ☑
    Create            ☑        ☑       ☑       ☐
    Update            ☑        ☑       ☐       ☐
    Delete            ☑        ☐       ☐       🔒
▾ Users               ◐        ☐       ☐       ☐
    Read              ☑        ☑       ☐       ☑
    Create            ☑        ☐       ☐       ☐
    Update            ☑        ☐       ☐       ☐
    Delete            ☑        ☐       ☐       🔒
▸ Billing             ☐        ☐       ☐       ☐   ← tertutup
```

### Semantik toggle

| Target | Perilaku |
|---|---|
| Sel aksi (daun) | Toggle satu izin — sama seperti sekarang, satu `onValueChange` dengan diff per daun. |
| Sel pada baris modul (per role) | Tri-state agregat dari seluruh aksi role itu di modul tersebut (`☑` semua, `◐` sebagian, `☐` tidak ada); klik menyalakan/mematikan semua aksi anak untuk role itu. |
| Header baris modul (kiri) | Toggle seluruh modul untuk semua role sekaligus. |
| Header baris aksi (kiri) | Toggle aksi itu untuk semua role — sama seperti baris datar sekarang. |
| Header kolom (role) | Toggle role untuk semua aksi di semua modul. |
| Chevron `▾/▸` | Buka/tutup anak. Murni presentasi: tidak mengubah nilai dan tidak masuk diff. |

Aturan turunan:

- **Nilai hanya disimpan di daun.** ID modul tidak menjadi kunci di `PermissionValue`; agregat selalu dihitung dari daun, jadi dirty banner, reset per sel, dan riwayat diff tidak berubah konsep.
- **Bulk toggle menjangkau anak yang sedang tertutup.** Terbuka/tertutup adalah urusan tampilan, bukan scope; jumlah sel yang berubah diumumkan lewat live region (mis. "12 permissions selected").
- **`locked` tetap per daun.** Agregat modul mengecualikan daun terkunci dari penyebut (konsisten dengan perilaku kolom/baris sekarang); chevron tetap dapat dipakai walau semua daun terkunci.
- **Ketergantungan antar-aksi tidak ditanam di komponen.** Aturan domain seperti "`Update` mengimplikasikan `Read`" adalah kebijakan konsumen, dieksekusi lewat transformasi di `onValueChange` atau `locked` — bukan perilaku bawaan `PermissionMatrix`.

### Keyboard & screen reader (treegrid)

- Tabel menjadi `role="treegrid"`; baris grup membawa `aria-level={1}` dan `aria-expanded`, baris aksi `aria-level={2}`.
- Panah Atas/Bawah/ Kiri/Kanan mempertahankan model roving focus sekarang; pada header baris grup, Panah Kanan membuka dan Panah Kiri menutup grup.
- Bila grup dilipat saat fokus berada di salah satu anaknya, fokus berpindah ke baris grup induk.
- Anak yang tertutup tidak dirender (tidak masuk urutan fokus maupun hitungan `gridcell`).

## Tasks (jalur small-fix)

- [x] Tambahkan relasi induk opsional pada `PermissionResource` + validasi struktur tree (induk hilang, siklus, kedalaman > 2) memakai jalur state error yang sudah ada.
- [x] Render baris grup/anak dengan agregat tri-state per modul, expand/collapse (default semua terbuka, state internal komponen), dan semantik `treegrid`.
- [x] Perluas navigasi keyboard: buka/tutup grup dengan panah Kiri/Kanan, pemulihan fokus ke induk saat melipat, bulk toggle menjangkau anak tertutup dengan pengumuman live region.
- [x] Tambahkan dataset modul dan kontrol `Flat | Module tree` pada halaman showcase `patterns/permission-matrix`, plus catatan pola (semantik agregat, aturan daun, master-detail sebagai alternatif untuk modul sangat banyak).
- [x] Tambahkan test komponen (agregat, collapse, keyboard, diff daun, locked) dan perbarui test halaman.
- [x] Verifikasi

## Keputusan

Semua keputusan berikut **diterima** bersama persetujuan CR oleh user 2026-12-12.

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Relasi dinyatakan sebagai `parentId?: string` pada daftar resource datar, bukan struktur `children` bersarang | Daftar datar menjaga urutan render, validasi duplikat, dan kunci `PermissionValue` yang sudah ada; perubahan API bersifat aditif dan kompatibel ke belakang. |
| 2 | Kedalaman dibatasi dua tingkat (modul → aksi) | Use case yang dibahas adalah modul dan aksinya. Kedalaman arbitrer menambah kompleksitas treegrid tanpa kebutuhan nyata (aturan 3x). |
| 3 | State buka/tutup disimpan internal komponen (default: semua grup terbuka), tanpa prop controlled | Nilai permission adalah satu-satunya state produk; ekspansi adalah state tampilan lokal, sejalan dengan state daftar diff internal saat ini. Prop controlled baru ditambah bila ada konsumen nyata yang membutuhkannya. |
| 4 | Aturan implikasi antar-aksi (mis. `Update` ⇒ `Read`) di luar komponen | Urutan dan keberlakuan aturan berbeda per produk; menanamnya di komponen akan mengubah diff konsumen lain secara diam-diam. |
| 5 | Perbaikan sticky opaque CR-100 adalah prasyarat yang sudah selesai | Baris grup menambah permukaan sticky (header baris tetap `bg-muted` solid); tidak ada permukaan sticky transparan baru yang diperkenalkan CR ini. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA.
- [x] Perilaku Radix/a11y tidak rusak.
- [x] API `cva` dan export tetap konsisten.
- [x] State loading, empty, dan error relevan tersedia.
- [x] Showcase/docs diperbarui bila perlu.
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-102-permission-matrix-resource-tree`
Commit: `feat: tambah baris tree modul pada permission matrix [CR-102]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
