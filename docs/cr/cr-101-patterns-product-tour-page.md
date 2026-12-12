# CR-101 — Patterns: halaman Product Tour

**Status:** approved (menunggu review/done user)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/product-tour.md`, verdict `buruk`, 5 major / 2 minor) + verifikasi kode & screenshot 2026-12-12
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/product-tour/page.tsx`

## Konteks

Halaman `patterns/product-tour` adalah halaman kedua **Gelombang 2** seri Patterns per halaman. Bentuk halamannya adalah *demo tur terpandu di atas mock dashboard*: inti halamannya satu panel demo yang bisa dijalankan, bukan enam blok kartu setara. CR ini membereskan temuan komposisi, hierarki, dan kontrol dari audit tanpa mengubah API `packages/ui` (`Tour` di `packages/ui/src/components/overlay/tour.tsx` tidak disentuh; test komponennya sudah ada di `tour.test.tsx`).

Catatan verifikasi 2026-12-12 terhadap `page.tsx` saat ini:

- Eyebrow sudah `"UX Recipe Scenario"` (CR-094 Keputusan 7) — tidak dibuka lagi.
- Belum ada `page.test.tsx` di route ini; test ditambah oleh CR ini.
- Varian `Empty` mengklaim "Start tour is disabled when steps are empty" (`page.tsx:232`), tetapi tombolnya tidak pernah `disabled` — `mulaiTur` hanya return diam-diam. Klaim dan perilaku diselaraskan di CR ini.

## Temuan

Lokasi: `apps/showcase/src/app/(docs)/patterns/product-tour/page.tsx`. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_product-tour__*` (light 1440, dark 1440, mobile 390).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `page.tsx:118–132` | **D1.2/D2.1/D1.3 Instruksi mendahului demo & trigger melayang.** Enam langkah bernomor manual di `<ol>` tampil sebelum demo; tombol `Start tour` primary berdiri sendiri di gutter di luar panel mana pun. Di mobile seluruh layar pertama hanya instruksi. | Panel demo muncul pertama setelah `PageHeader`; satu-satunya `Start tour` berada di header panel demo; langkah percobaan (`Try it`) pindah ke bawah demo sebagai docs terbuka. |
| 2 | major | `page.tsx:128–131,295–298,301–308` | **D2.1/D6.2 Tiga aksi bersaing.** `Start tour` muncul dua kali (trigger melayang + aksi `EmptyState` di kartu keyboard), ditambah `Close tour & return focus` di dalam kartu docs — aksi demo bocor ke dokumentasi. | Satu trigger `Start tour` di panel demo. Hasil tur tampil sebagai strip status di panel demo; tidak ada tombol aksi demo di section docs. Penutupan tur dijelaskan sebagai teks di `Keyboard & screen readers`, bukan tombol. |
| 3 | major | `page.tsx:86,134,197,268,282` (struktur) | **D2.3/D5.2 Hierarki datar.** Lima `Card` setara berjudul `CardTitle text-sm`, tanpa `h2`; demo, kontrol, resep, dan catatan keyboard berbobot sama. `EmptyState` hasil tertanam di dalam kartu keyboard (lapisan ke-3). | Satu panel demo berbingkai; semua section di bawahnya terbuka (tanpa `Card`) dipimpin `SectionHeading` (`h2`): `Try it`, `Demo states`, `Keyboard & screen readers`, `Implementation`. |
| 4 | major | `page.tsx:141–169` | **D3.4/D2.6 Mock berisi anotasi implementasi.** Target bertuliskan `[Create Project] (step 1)`, `(step 4)`, `Example mini table (step 5)` — contoh tidak terbaca sebagai aplikasi. | Mock dashboard realistis tanpa anotasi langkah: action bar berisi tombol `Create Project` dan kontrol `Find tasks`/`Filter by status` yang tampak sebagai UI produk, kartu metrik, dan tabel tugas. Penanda target hanya dari spotlight `Tour` saat tur berjalan (`data-tour-target` tetap, tak terlihat). |
| 5 | major | `page.tsx:203–218,220–228,255–259` | **D2.5/D4.1 Kontrol state bukan kontrol state.** Lima tombol varian campur `default` (fill `primary` = warna aksi) dan `outline` dengan `aria-pressed`; checkbox `Hide step 3 (without reload)` menduplikasi varian `Step 3 missing` (logika `hilangTiga` membaca keduanya); banner `Step 3 skipped…` tampil permanen selama demo belum berjalan. | `SegmentedControl` `@ds/ui` (`aria-label="Tour demo state"`) dengan label ringkas: `Full tour`, `Step 3 missing`, `All missing`, `Empty`, `Loading`. Checkbox dihapus — keadaan step-3-hilang hanya dikendalikan varian. Banner/status `skipped-missing` hanya muncul setelah tur berjalan atau pada varian terkait, di strip hasil panel demo. |
| 6 | minor | `page.tsx:110–115,137` | **D1.3/D4.2 Metadata melayang & identifier mentah.** Badge `driver.js` dan `5 steps` menggantung di kanan `PageHeader`; deskripsi kartu memuat `(S-005.20)`. | Badge keluar dari header; fakta `driver.js`/5 langkah masuk teks `Implementation`. Identifier `S-005.20` dihapus dari copy tampil. |
| 7 | minor | `page.tsx:118–125,155–161` | **D1.5/D6.6 Lebar teks & stat mobile.** Teks instruksi ±720px di kontainer 1024px (ruang kosong ±300px); grid stat `grid-cols-3` mematahkan `Active 12` menjadi dua baris di 390px. | Docs terbuka memakai `max-w-prose`; stat mock memakai `grid-cols-1 sm:grid-cols-3` (satu kolom di mobile). |

## Perubahan yang Diusulkan

Hanya di `apps/showcase/src/app/(docs)/patterns/product-tour/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/product-tour/page.tsx` (dirombak sesuai struktur di bawah)
- `apps/showcase/src/app/(docs)/patterns/product-tour/page.test.tsx` (baru: render panel demo, satu trigger, pergantian varian via `SegmentedControl`, Start tour disabled saat `Empty`, hasil finish/skip di strip status)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario
  Product Tour
  Start a guided tour of the example dashboard. Move through each spotlight
  with Next or Back, or close it from the popover.
─────────────────────────────────────────────────────────────────────────────

Demo state: [ Full tour | Step 3 missing | All missing | Empty | Loading ]
            (DemoControl berlabel + SegmentedControl, di atas demo —
            pola halaman Rich Text Editor & Image Cropper)

┌─ Panel demo (satu-satunya permukaan berbingkai) ──────────────────────────┐
│ Example dashboard                              [ Start tour ]  ← trigger  │
│                                                    satu-satunya           │
│ [ Create Project ]  [ Find tasks… ]  [ Filter by status ]                 │
│ ┌ Active 12 ┐ ┌ Done 48 ┐ ┌ Archived 7 ┐   (1 kolom di mobile)            │
│ ┌ Task table … ┐                                                          │
└───────────────────────────────────────────────────────────────────────────┘
Progress: Step n of 5  ▓▓▓░░
Readout hasil (role="status") + [ Reset demo ]   ← di bawah panel, pola
  footer demo RTE/Image Cropper; sebelum tur pertama: "No tour results yet."

Five stops, in order                    ← SectionHeading h2, grid spesimen
                                          5 langkah tur (pola spesimen RTE)

Try to break it                         ← SectionHeading h2, 3 kasus tepi
                                          (Step 3 missing / Esc / Empty),
                                          pola border-t highlight RTE/IC

Keyboard & screen readers               ← SectionHeading h2, grid 5 kolom:
                                          daftar shortcut Kbd + catatan
                                          aria (pola RTE/Image Cropper)

Drop it in                              ← SectionHeading h2, grid 5 kolom:
                                          kontrak prop + CodeBlock @ds/ui
                                          (driver.js, persistensi onFinish/
                                          onSkip di kontrak)
```

### Detail perilaku

1. **Satu trigger** — `Start tour` hanya di header panel demo (`data-testid="tour-start"` dipertahankan untuk test). Ref fokus tetap dikembalikan ke trigger setelah `onFinish`/`onSkip`.
2. **Bar simulasi state** — `SegmentedControl` `@ds/ui` dengan 5 opsi (`Full tour`, `Step 3 missing`, `All missing`, `Empty`, `Loading`) menggantikan deretan `Button` `aria-pressed` dan checkbox `Hide step 3`. Memilih varian menutup tur yang sedang berjalan.
3. **Mock tanpa anotasi** — label `(step N)`, kurung siku `[...]`, dan baris `Example mini table (step 5)` dihapus; target tur tetap terpasang lewat `data-tour-target` yang tidak tampil. Isi mock (nama tugas, angka metrik) tidak berubah makna.
4. **Readout hasil di bawah panel** — progress (`Step n of 5` + `Progress`), pesan `role="status"` hasil finish/skip, daftar status per langkah, dan peringatan `skipped-missing`/`All targets missing` tampil sebagai footer demo di bawah panel (dengan `Reset demo` ghost di kanan, pola RTE/Image Cropper). Sebelum tur pertama berjalan, readout menampilkan teks tenang satu baris (`No tour results yet — run the tour to see per-step status.`), bukan `EmptyState` bertombol.
5. **Klaim `Empty` dibuat jujur** — pada varian `Empty`, `Start tour` benar-benar `disabled` (dan pada varian `Loading`, trigger `aria-busy`/disabled selama jeda 400ms), menggantikan return diam-diam di `mulaiTur`.
6. **Resep memakai `CodeBlock`** — `<pre>` mentah + tombol `Copy recipe` gantung diganti `CodeBlock` `@ds/ui` (tombol copy di header blok), mengikuti CR-100. Isi resep diselaraskan dengan struktur baru (state `open`, persistensi `onFinish`/`onSkip` tetap).

## Tasks (jalur small-fix)

- [x] Rombak `apps/showcase/src/app/(docs)/patterns/product-tour/page.tsx` (demo-first satu panel, trigger tunggal di header panel, mock tanpa anotasi, bar simulasi `SegmentedControl`, strip hasil di panel, docs terbuka dengan `SectionHeading` & `CodeBlock`, badge header dan `S-005.20` dihapus).
- [x] Tambah `apps/showcase/src/app/(docs)/patterns/product-tour/page.test.tsx` (render mock & trigger tunggal, ganti varian `Step 3 missing`/`Empty`, Start tour disabled saat `Empty`, finish/skip menampilkan hasil di strip status).
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, `NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run src/app/(docs)/patterns/product-tour/page.test.tsx`, `pnpm -C apps/showcase exec vitest run src/test/visual-language-guard.test.ts`.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Hapus checkbox `Hide step 3 (without reload)` | Menduplikasi varian `Step 3 missing`; dua kontrol untuk satu keadaan membingungkan dan mengotori logika `hilangTiga`. Satu keadaan = satu kontrol (`SegmentedControl`). |
| 2 | `EmptyState` hasil diganti teks status satu baris tanpa aksi | Aksi `Start tour` kedua di dalam `EmptyState` adalah sumber temuan #2; hasil tur adalah readout, bukan titik masuk aksi. Trigger tetap satu di header panel. |
| 3 | Kontrol simulasi di atas demo dan readout di bawahnya, mengikuti pola halaman Rich Text Editor & Image Cropper (CR-096/097) | Diperbarui saat polesan atas permintaan user (perbandingan dengan dua halaman itu): `DemoControl` berlabel (`Demo state` + `SegmentedControl`) di atas panel, footer readout + `Reset demo` di bawah panel. Konsistensi ritme demo antar-halaman Patterns lebih penting daripada argumen awal "mock terbaca lebih dulu" — trigger `Start tour` tetap di dalam header panel. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA.
- [x] Perilaku Radix/a11y tidak rusak (fokus kembali ke trigger, `role="status"`, keyboard `Tour` tidak berubah).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, error (all-missing), dan skipped tersedia lewat varian.
- [x] Showcase/docs diperbarui (`SectionHeading`, `CodeBlock`, `SegmentedControl`).
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-101-patterns-product-tour-page`
Commit: `feat: uplift halaman patterns product-tour [CR-101]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
