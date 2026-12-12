# CR-100 — Patterns: halaman Permission Matrix

**Status:** done (ditetapkan user 2026-12-12 — instruksi push, merge ke `pattern-polish`, lalu lanjut CR-102)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/permission-matrix.md`) + verifikasi kode 2026-12-12 + diskusi pola role dinamis/banyak
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.tsx`

## Konteks

Halaman `patterns/permission-matrix` menjadi halaman pertama **Gelombang 2** (verdict audit: `buruk`, 5 major / 2 minor). Selain membereskan temuan komposisi, depth, kontrol, dan sisa copy Indonesia, demo diperkaya dengan pola praktis untuk **role banyak & dinamis** (pencarian role, tambah/clone custom role, dan mode `compact`) agar mencerminkan skenario *Workspace Access Control* nyata tanpa mengubah API `packages/ui`.

## Temuan

Lokasi: `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.tsx` dan `_lib/recipe.ts`. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_permission-matrix__*` (light 1440, dark 1440, mobile 390).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `page.tsx:96–126`, `:170–192` | **D1.1/D1.2/D2.7 Demo terdorong & kontrol jauh.** Lima langkah instruksi + 2 tombol mendahului matriks (di mobile matriks baru muncul di layar ke-2). Pengendali `Demo states` berada di kartu terpisah ~500px di bawah matriks, dipisahkan `Accessibility notes`. | Demo langsung muncul setelah `PageHeader`; bar simulasi state dan toolbar produk tepat di atas matriks; panduan `Try it` pindah ke bawah demo. |
| 2 | major | `page.tsx:86,93,159,172,196` | **D2.3/D5.2 Hierarki datar & eyebrow lama.** Empat `Card` setara berjudul `CardTitle` (`text-sm`), tanpa `h2` (`SectionHeading`). Eyebrow masih `"Pattern"`, bukan `"UX Recipe Scenario"`. | Gunakan eyebrow `"UX Recipe Scenario"`. Jadikan section docs terbuka tanpa `Card` pembungkus, dipimpin `SectionHeading` (`h2`). |
| 3 | major | `page.tsx:91,125–126` | **D5.1/D6.5 Tiga lapis border.** `Card` → `div.rounded-lg.border.bg-background.p-4` → border internal `PermissionMatrix`. Di dark mode lapisan ini menyatu; di mobile menyempitkan grid hingga hanya ~2 kolom terlihat. | Hapus `Card` dan wrapper `border p-4` ganda; biarkan `PermissionMatrix` menjadi satu-satunya permukaan demo dengan lebar penuh di mobile. |
| 4 | major | `page.tsx:102–119` | **D2.5/D6.2 Toggle lokal duplikat & menyerupai aksi.** Tombol `Theme: light` menduplikasi switcher tema global di header showcase; `Try 20 columns` bergaya tombol outline mono di bawah instruksi, jauh dari objeknya. | Hapus `Theme: light` lokal. Pindahkan switching dataset (`5 roles` / `20 roles`) dan state ke `SegmentedControl` `@ds/ui` di atas matriks. |
| 5 | minor | `page.tsx:175–190` | **D6.2/D3.1 Chip state tak seragam.** Enam tombol state memakai `Button variant="outline"` dengan panjang label timpang (`Empty` vs `5×8 dataset (locked cells)`). | Gunakan `SegmentedControl` `@ds/ui` dengan label ringkas dan seragam (`Default`, `Unsaved`, `20 roles`, `Empty`, `Invalid`, `Loading`, `Error`). |
| 6 | major | `page.tsx:199–209`, `_lib/recipe.ts:2–15` | **D3.4/D6.1 Kode mentah & copy Indonesia.** `<pre>` mentah dengan tombol `Copy recipe` menggantung di bawah; `_lib/recipe.ts` masih berisi komentar Indonesia (`sekali per aksi`), `'hapus'`, dan `'Dikunci kebijakan'`. | Tulis ulang resep dalam Bahasa Inggris yang selaras dengan demo dan tampilkan memakai `CodeBlock` `@ds/ui` (tombol copy di header). |
| 7 | minor | `page.tsx:121–149`, `_lib/demo-data.ts:24–27` | **D1.4/D6.6 Mobile sempit & use case abstrak.** Dataset 20 kolom hanya bernama `Role 01..Role 20`; tidak ada cara menyaring kolom atau menambah role dinamis seperti skenario akses workspace nyata. | Ganti `WIDE_ROLES` dengan 20 nama role workspace realistis; sediakan toolbar produk (**Search roles**, **`+ Add role`** dengan opsi clone, dan toggle **Compact** `density`) di atas matriks. |
| 8 | major | `packages/ui/src/components/data-display/permission-matrix.tsx:380,391,409` | **Frozen pane transparan (temuan review user 2026-12-12).** Sel sticky pojok/header kolom/header baris memakai `bg-muted/40`, sehingga sel yang bergeser di bawahnya tembus dan bertumpuk saat scroll vertikal maupun horizontal. `backdrop-blur` bukan perbaikan: konten di bawah tetap terlihat (buram) dan mahal saat scroll. | Ganti ke permukaan solid `bg-muted` pada ketiga sel sticky dan tambahkan garis tepi `shadow-[…_var(--color-border)]` sebagai pemisah frozen pane; kunci dengan regression test yang melarang `bg-muted/40` pada sticky header. |

## Perubahan yang Diusulkan

Di `apps/showcase/src/app/(docs)/patterns/permission-matrix/`, ditambah satu pengecualian yang disetujui user saat review (temuan #8): perbaikan background sticky di `packages/ui/src/components/data-display/permission-matrix.tsx` — hanya class permukaan sticky, tanpa perubahan API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/_lib/demo-data.ts` (perbarui `WIDE_ROLES` ke 20 role workspace realistis; helper untuk membuat/clone role baru)
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/_lib/recipe.ts` (resep English, selaras dengan pola controlled + filter role)
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.tsx` (dirombak sesuai struktur di bawah)
- `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.test.tsx` (perbarui & tambah test untuk search role, add/clone role, density compact, dan state simulasi)
- `packages/ui/src/components/data-display/permission-matrix.tsx` (sticky pojok/kolom/baris: `bg-muted/40` → `bg-muted` solid + garis tepi frozen pane)
- `packages/ui/src/components/data-display/permission-matrix.test.tsx` (regression test: sticky header wajib opaque)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario
  Permission Matrix
  Manage permissions across roles and resources. Filter roles, add custom
  roles, review unsaved changes, and inspect locked policies.
───────────────────────────────────────────────────────────────────────────────

[State: Default | Unsaved | 20 roles | Empty | Invalid | Loading | Error]

┌─ Toolbar produk (tampil saat matriks aktif) ───────────────────────────────┐
│ [ Search roles... (5 of 5) ]            [ Default | Compact ]  [+ Add role]│
│ (inline panel "+ Add role" saat dibuka: Name + Copy from role + Add/Cancel)│
└────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│  PermissionMatrix (langsung, 1 lapisan border, lebar penuh di mobile)      │
└────────────────────────────────────────────────────────────────────────────┘
Status notice (role="status", saat ada aksi simpan/batal/tambah role)

Try it                                        ← SectionHeading h2, 3 langkah
                                                ringkas (max-w-prose, tanpa Card)

Scaling to many roles                         ← SectionHeading h2, panduan singkat
                                                kapan pakai filter/compact matriks vs
                                                master-detail (max-w-prose)

Keyboard & screen readers                     ← SectionHeading h2, daftar shortcut
                                                ringkas (max-w-prose)

Implementation                                ← SectionHeading h2 + CodeBlock @ds/ui
```

### Detail perilaku

1. **Bar simulasi state** — memakai `SegmentedControl` `@ds/ui` (`aria-label="Matrix demo state"`) dengan 7 opsi ringkas: `Default`, `Unsaved`, `20 roles`, `Empty`, `Invalid`, `Loading`, `Error`. Catatan kebijakan 1 baris di bawahnya (`"Viewer × Delete" is locked by policy.`).
2. **Search roles** — `Input` dengan `aria-label="Filter roles"` yang menyaring prop `roles` yang dikirim ke `PermissionMatrix` tanpa mengubah `value` maupun `initialValue` di state utama (sehingga unsaved changes pada role lain tetap utuh). Menampilkan hitungan `Showing X of Y roles`; jika pencarian tidak cocok dengan role mana pun, menampilkan pesan inline + tombol `Clear filter` (bukan menimpa state `Empty` matriks).
3. **Add custom role (`+ Add role`)** — tombol membuka panel inline ringkas (`Role name` + `Copy permissions from` `<select>` / pilihan role existing + `Add` / `Cancel`). Validasi: nama wajib diisi dan tidak duplikat (case-insensitive). Role baru langsung ditambahkan ke daftar `roles`, `value`, dan `saved` (baseline) agar bisa langsung diedit, dan diumumkan via `role="status"`.
4. **Density (`Default` | `Compact`)** — `SegmentedControl` `@ds/ui` (`aria-label="Matrix density"`) yang diteruskan ke prop `density` bawaan `PermissionMatrix`.
5. **Satu lapisan permukaan** — tanpa `Card` dan tanpa wrapper `border p-4`; di mobile matriks memakai lebar penuh viewport konten.

## Tasks (jalur small-fix)

- [x] Perbarui `apps/showcase/src/app/(docs)/patterns/permission-matrix/_lib/demo-data.ts` (20 role workspace realistis + helper clone/tambah role).
- [x] Perbarui `apps/showcase/src/app/(docs)/patterns/permission-matrix/_lib/recipe.ts` (resep English, selaras dengan penggunaan controlled).
- [x] Rombak `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.tsx` (eyebrow `UX Recipe Scenario`, demo-first, 1 border, bar simulasi `SegmentedControl`, toolbar Search + Add role + Density, docs terbuka dengan `SectionHeading` & `CodeBlock`).
- [x] Perbarui `apps/showcase/src/app/(docs)/patterns/permission-matrix/page.test.tsx` (cakup render grid, toggle kolom, locked cell, dirty/empty, search roles, add/clone role, dan density).
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, `NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run src/app/(docs)/patterns/permission-matrix/page.test.tsx`, `pnpm -C apps/showcase exec vitest run src/test/visual-language-guard.test.ts`.
- [x] Review fix temuan #8: sticky header `PermissionMatrix` dibuat opaque (`bg-muted` + garis tepi token) dan dikunci regression test di `permission-matrix.test.tsx`; verifikasi ulang test komponen 15/15, test halaman 7/7, guard 5/5, typecheck & lint hijau.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Hapus tombol `Theme: light` lokal | Duplikat dengan switcher tema global di header showcase dan menciptakan lapisan border ekstra (`pm-theme-scope`). |
| 2 | Tambah Search roles, `+ Add role` (dengan clone), dan Density di halaman | Menjawab kebutuhan praktis role banyak/dinamis di skenario *Workspace Access Control* tanpa mengubah kontrak `@ds/ui`. |
| 3 | Pisahkan bar simulasi state dan toolbar produk | State simulasi (`Empty`, `Loading`, `Error`, dll.) adalah alat showcase, sedangkan Search/`+ Add role`/Density adalah bagian dari pola produk. |
| 4 | Frozen pane memakai background solid `bg-muted`, bukan `bg-muted/40` atau `backdrop-blur` (disetujui user saat review) | Transparansi/blur membuat sel yang bergeser tetap terlihat bertumpuk; frozen pane harus opaque agar scroll dua arah terbaca bersih. Perbaikan di komponen `@ds/ui`, bukan tambalan di halaman, agar semua konsumen mendapat perilaku yang sama. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA.
- [x] Perilaku Radix/a11y tidak rusak (fokus, keyboard grid, `role="status"`).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, error, invalid, dan unsaved tersedia.
- [x] Showcase/docs diperbarui (`SectionHeading`, `CodeBlock`, `SegmentedControl`).
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-100-patterns-permission-matrix-page`
Commit: `feat: uplift halaman patterns permission-matrix [CR-100]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
