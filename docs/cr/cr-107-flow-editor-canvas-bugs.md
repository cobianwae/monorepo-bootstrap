# CR-107 — Patterns Flow Editor: kedip overlay saat drag & sibling ikut bergeser

**Status:** approved (disetujui user 2026-12-13)
**Sumber:** laporan user 2026-12-13 saat review CR-105 ("canvas kedap kedip waktu digeser" + "tambah Wait/email lalu geser node, sibling sebelumnya ikut geser") + reproduksi browser CDP 2026-12-13
**Ref:** `docs/cr/cr-105-patterns-flow-editor-page.md`, CR-019 (inspector on-demand), story 005-04 AC-01, `apps/showcase/src/app/(docs)/patterns/flow-editor/page.tsx`, `packages/ui/src/components/overlay/sheet.tsx`

## Temuan

Lokasi utama: `apps/showcase/src/app/(docs)/patterns/flow-editor/page.tsx`.

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `page.tsx:208–224` + `:374` | **Kanvas berkedip saat node digeser.** `handleSelectionChange` selalu `setSelected(selection)` dan `Sheet` dibuka langsung dari seleksi. React Flow memilih node saat **pointerdown**, jadi sheet modal terbuka di tengah drag: `SheetOverlay` (`fixed inset-0 bg-overlay backdrop-blur-xs`, animasi 300ms) meredupkan layar dan Radix modal men-set `body { pointer-events: none }` + focus trap, sehingga drag/pan tersendat dan overlay muncul-hilang. Panning di area kosong terbukti mulus (transform viewport berubah tanpa overlay). Membuka inspector saat **klik** tetap wajib (AC-01 story 005-04, test CR-019). | Pisahkan `inspectorOpen` dari seleksi. Saat pointer aktif, tunda pembukaan sampai `pointerup` yang tidak bergeser (klik); drag tidak membuka sheet. Seleksi keyboard/programatik tetap langsung membuka. Semua jalur tutup mereset state. |
| 2 | major | `page.tsx:227–240` | **Sibling node ikut bergeser setelah menambah node.** `handleAddFromPalette` menambah node `selected: true` tanpa men-deselect node lama; setelah dua node ditambah, drag satu node menggeser semuanya (multi-drag React Flow). Positif: kedua node juga diletakkan di koordinat identik (viewport center) sehingga bertumpuk. | Deselect semua node sebelum menambah node baru (hanya node baru terpilih) + offset posisi bertingkat 24px per tambahan. |

Catatan: bug yang sama di `packages/ui/src/components/canvas/flow-editor.tsx:1534–1551` (uncontrolled `handleAddFromPalette`) dicatat sebagai temuan #7 **CR-106** dan **tidak** diubah di CR ini (menyentuh perilaku semua konsumen).

## Perubahan yang Diusulkan

Hanya `apps/showcase/src/app/(docs)/patterns/flow-editor/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

- `page.tsx`: state `inspectorOpen` + ref pointer (down/move/up/cancel) di wrapper `<section aria-label="Interactive demo">`; `handleSelectionChange` menunda buka saat pointer aktif; `Sheet open={inspectorOpen && selectedCount > 0}` dan `onOpenChange` membuka/menutup state; `handleAddFromPalette` men-deselect node lain + offset 24px; semua jalur tutup (`handleCancel`, `handleDelete`, `handleDuplicate`, `handleResetDemo`) mereset `inspectorOpen`; reset demo mereset counter offset.
- `page.test.tsx`: dua test baru — drag tidak membuka inspector dan klik tanpa geser tetap membuka; tambah dua node menyisakan satu node terpilih dan posisi ber-offset.

## Tasks (jalur small-fix)

- [x] Pisahkan `inspectorOpen` dari seleksi; buka inspector setelah klik (pointerup tanpa pergeseran >6px), bukan saat pointerdown/drag.
- [x] Deselect node lain saat menambah dari palette dan beri offset posisi bertingkat.
- [x] Reset `inspectorOpen` di semua jalur tutup dan reset demo.
- [x] Tambah test halaman untuk kedua perilaku.
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, test halaman + guard, dan reproduksi browser (CDP) untuk drag, tambah node, dan klik.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Perbaikan halaman saja; bug uncontrolled di komponen dicatat ke CR-106 | Dipilih user 2026-12-13. Perubahan `FlowEditor` menyentuh perilaku semua konsumen dan perlu test komponen sendiri. |
| 2 | Inspector tetap terbuka saat klik, tetapi setelah pointerup | AC-01 story 005-04 dan test CR-019 mengunci klik membuka inspector. Yang harus hilang hanya pembukaan saat drag, bukan aksinya. |
| 3 | Ambang drag 6px | Cukup membedakan klik dari drag tanpa mengganggu klik dengan gerak pointer kecil; React Flow memilih node pada pointerdown, jadi ambang harus di halaman. |
| 4 | Offset node baru 24px per tambahan, siklus 6 | Mencegah node bertumpuk persis saat tambah berulang tanpa mengubah posisi dari komponen; reset demo mengembalikan siklus. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark tidak berubah (tidak ada warna baru).
- [x] Perilaku Radix/a11y tidak rusak (sheet tetap modal saat terbuka; fokus/Esc/overlay tetap menutup).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, dan error tidak berubah.
- [x] Showcase/docs diperbarui (CR-107, BACKLOG, STATUS, STATUS-LOG; CR-106 mencatat temuan komponen).
- [x] `pnpm typecheck`, `pnpm lint` pass; test halaman 11/11 pass.

## Eksekusi

Branch: `cr-107-flow-editor-canvas-bugs`
Commit: `fix: hentikan kedip overlay dan multi-drag node flow editor [CR-107]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
