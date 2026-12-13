# CR-105 — Patterns: halaman Flow Editor

**Status:** approved (disetujui user 2026-12-13)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/flow-editor.md`, verdict `buruk`, 4 major / 3 minor) + verifikasi kode & screenshot 2026-12-13; arah disetujui user 2026-12-13
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/flow-editor/page.tsx`

## Konteks

Halaman `patterns/flow-editor` adalah halaman kelima **Gelombang 2** seri Patterns per halaman (setelah CR-100 Permission Matrix, CR-101 Product Tour, CR-103 Calendar, dan CR-104 Org Chart Studio). Bentuk halamannya adalah *kanvas alur yang bisa dibangun dan diedit*: inti halamannya `FlowEditor` itu sendiri. CR ini membereskan temuan komposisi, hierarki, dan kontrol ganda dari audit di sisi halaman showcase tanpa mengubah API `packages/ui`.

Catatan verifikasi 2026-12-13 terhadap kode saat ini:

- Temuan audit masih berlaku: toolbar halaman berisi pemilih art direction + `Switch` + 6 tombol (`page.tsx:270–295`), kartu instruksi `bg-info/5` 6 langkah mendahului kanvas (`:298–312`), kanvas dibungkus `Card` di dalam grid 12 kolom `lg:col-span-9` (`:314–366`) sehingga kolom kanan kosong, dan route belum punya section docs sama sekali (Try it / Keyboard / Drop it in).
- `Switch` di toolbar **bukan** kontrol tema: ia mengontrol `minimapEnabled`, sementara label "Light"/"Dark" di sebelahnya hanya menampilkan `resolvedTheme` (`:273–279`). Pembaca mengira itu toggle tema — persis kekeliruan yang tercatat di temuan audit #1.
- Tombol "Snap grid off" halaman (`:326–334`) adalah **kontrol mati**: `FlowEditor` memakai `snapToGrid` prop hanya sebagai nilai awal state internal (`packages/ui/src/components/canvas/flow-editor.tsx:1049`) dan toolbar komponen mengubah state internal itu (`:1553,1634`), sehingga menekan tombol halaman hanya mengganti labelnya.
- Minimap punya dua pengatur: prop `minimap` halaman (`:354`) dengan effect sinkron (`flow-editor.tsx:1060–1065`) dan tombol `Minimap` di toolbar komponen (`:707–712`). Pola duplikasi yang sama dengan CR-103/CR-104.
- Temuan audit yang berada di dalam komponen, bukan halaman: label status node memakai utility `text-micro` 0.625rem/10px (`packages/ui/src/styles.css:21`, `flow-editor.tsx:422`), glyph zoom memakai `text-[10px]` ×3 (`:582,592,598`), `MiniMap` light mode tampil sebagai kotak biru tanpa permukaan (`:939–949`), panel palette `md:w-64` menyisakan ruang kosong ±300px (`:881`), dan fit-view mobile berakhir di zoom 41% sehingga label tak terbaca. Semuanya **di luar scope** CR ini (Keputusan 1) dan dicatat sebagai input **CR-106** (komponen `FlowEditor`).
- Copy Indonesia di komponen (placeholder "Cari jenis node…", aria `Handle keluaran`/`Handle masuk`, `Perkecil`/`Perbesar`, `Atur 100%`, `Buka kunci interaksi`, empty action "Tambah node pertama") tetap menjadi wilayah CR copy terpisah sesuai inventaris CR-093; CR ini hanya memakai label English di sisi halaman.

## Temuan

Lokasi utama: `apps/showcase/src/app/(docs)/patterns/flow-editor/page.tsx`. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_flow-editor__*` (light 1440, dark 1440, mobile 390).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `page.tsx:270–295` | **D2.1/D2.5/D2.6 Toolbar penuh aksi & kontrol ganda.** Dua `primary` ("Load example", "Reset demo"), satu `destructive` ("Invalid edge"), tiga `outline`; pemilih art direction dan `Switch` minimap berlabel tema ikut menempel di baris yang sama. Mobile: toolbar jadi tiga baris. | Satu unit demo tanpa toolbar: pemilih art direction + `Switch` keluar dari halaman (minimap diatur toolbar komponen). Enam tombol menjadi `DemoControl` `State` segmented + dua ghost action di footer demo (`Try a rejected connection`, `Reset demo`). |
| 2 | major | `page.tsx:298–312` | **D1.2/D4.2 Kartu instruksi mendahului kanvas.** `Card border-info/30 bg-info/5` berisi 6 langkah tampil sebelum pengguna melihat kanvas; di mobile seluruh layar pertama berisi instruksi. Permukaan status dipakai untuk instruksi biasa. | Kanvas adalah blok pertama setelah `PageHeader`. Enam langkah pindah ke section `Try it` di bawah demo, dibatasi `max-w-prose`. |
| 3 | major | `page.tsx:314–366` | **D1.4/D5.1 Kanvas bukan fokus.** `Card` berisi `CardHeader` (`CardTitle text-sm` "Flow canvas" + hitungan) dan `CardContent p-0` membungkus `FlowEditor`; kanvas hidup di dalam grid 12 kolom `lg:col-span-9` sehingga kolom kanan kosong dan kanvas terpotong tepi kanan. Border Card + border kanvas = dua lapis bingkai. | Hapus `Card` dan grid; `FlowEditor` lebar penuh sebagai satu-satunya permukaan demo. Nama aksesibel kanvas dari prop `ariaLabel`. Hitungan node/edge pindah ke footer `role="status"`. |
| 4 | major | `page.tsx:326–334` + `flow-editor.tsx:1049,1553,1634` | **D6.2/D6.4 Kontrol Snap halaman mati & ganda.** Tombol "Snap grid off" mengubah state halaman yang tidak pernah dibaca ulang komponen; tombol `Snap` di toolbar komponen bekerja pada state internal. Dua kontrol untuk satu perilaku, satu di antaranya tidak berfungsi. | Hapus tombol Snap halaman; toolbar komponen satu-satunya pengatur snap/grid/minimap (pola CR-103/CR-104). `snapToGrid`/`gridSize` halaman dihapus dari demo. |
| 5 | minor | `page.tsx:317–335` | **D2.3 Judul area palsu.** "Flow canvas" (`CardTitle text-sm`) + deskripsi `text-xs` menjadi satu-satunya judul area, sejajar bobot dengan label kontrol di sekitarnya. | Judul area hilang bersama `Card`; area demo dinamai lewat `section aria-label="Interactive demo"` dan `ariaLabel` kanvas. Tidak ada heading baru untuk satu demo. |
| 6 | minor | `page.tsx:267` | **D3.4 Copy berbahasa implementasi.** "Token-based node canvas with pan/zoom, ≥44px handles, and a state matrix." menjelaskan isi komponen, bukan kegunaan bagi pembaca. | Satu kalimat kegunaan: membangun alur di kanvas (tambah, sambung, ganti nama, undo), dengan penegasan halaman pemilik data. |
| 7 | minor | `page.tsx:266,298,314` | **D1.3 Ritme tidak menyatu.** Root `space-y-6` (bukan ritme halaman pilot `space-y-10`), lalu baris toolbar → kartu info → grid kanvas sebagai tiga blok terpisah tanpa `animate-in`. | Root `animate-in fade-in-50 space-y-10 duration-200`; bar kontrol + kanvas + footer menjadi satu section `space-y-4`. |

Temuan komponen (di luar scope, input CR-106): `text-micro` 10px & `text-[10px]` ×3, permukaan `MiniMap` light mode, ruang kosong palette, fit-view mobile 41%, dan semantik prop `snapToGrid` yang hanya nilai awal.

## Perubahan yang Diusulkan

Hanya di `apps/showcase/src/app/(docs)/patterns/flow-editor/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/flow-editor/page.tsx` (dirombak; eyebrow `UX Recipe Scenario`)
- `apps/showcase/src/app/(docs)/patterns/flow-editor/_components/flow-docs.tsx` (baru: data 6 langkah, shortcut, catatan a11y, kontrak prop, resep + komponen `Try it`, `Keyboard & screen readers`, `Drop it in`)
- `apps/showcase/src/app/(docs)/patterns/flow-editor/page.test.tsx` (tambah lock perilaku halaman)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario                 (CR-094 Keputusan 7; ikon Workflow)
  Flow Editor
  Build and edit a flow on a canvas: add nodes, connect them,
  rename in the inspector, then undo. Your page owns the data;
  the component never fetches or saves on its own.
  (menggantikan copy "≥44px handles and a state matrix")
──────────────────────────────────────────────────────────────────────────

<section aria-label="Interactive demo" className="space-y-4">
  State: [ Populated | Loading | Empty | Error ]
         (DemoControl berlabel + SegmentedControl, pola pilot;
          flex flex-wrap gap-x-6 gap-y-4, tanpa Card/border)

┌─ FlowEditor (satu-satunya permukaan demo, lebar penuh) ──────────────────┐
│ palette + kanvas + toolbar komponen [Undo][Redo][Snap][Grid][Minimap]    │
└──────────────────────────────────────────────────────────────────────────┘
  footer demo (flex flex-wrap justify-between, pola footer RTE/CR-103):
  role="status" text-sm: 5 nodes · 4 edges   (atau hint per state,
                          atau "… · 1 selected" saat ada seleksi)
       [ Try a rejected connection ]  [ ⟳ Reset demo ]   (ghost, kanan)
  Inspector tetap Sheet kanan/bawah, dibuka lewat seleksi node/edge.
</section>

Try it                     ← SectionHeading; 6 langkah yang sama, ol max-w-prose
Keyboard & screen readers  ← SectionHeading; dl Kbd (Tab, Enter/Space, Delete,
                             Enter handle → Enter handle, Esc, Ctrl/Cmd+Z,
                             Shift+Ctrl/Cmd+Z, Ctrl/Cmd+Y) + dl catatan a11y
Drop it in                 ← SectionHeading; kontrak controlled border-l highlight
                             + CodeBlock resep
```

### Detail perilaku

1. **Demo-first satu unit** — `PageHeader` → section demo. Tidak ada heading section untuk demo (satu demo tidak perlu dua lapis judul). Ritme root mengikuti `visual-language.md`: `animate-in fade-in-50 space-y-10 duration-200`.
2. **`DemoControl` State** — `Populated` (`data`), `Loading`, `Empty`, `Error` memakai empat jalur state yang sudah ada. Hint per state tampil sebagai teks `role="status"` di footer, menggantikan readout `CardDescription` lama; `Populated` menampilkan hitungan `n nodes · m edges` dan menambah `· k selected` saat ada seleksi.
3. **Kontrol ganda dihapus** — `PaletteSwitcher`, `Switch` minimap, label tema, dan tombol `Snap grid off` halaman dihapus. `FlowEditor` berjalan dengan default komponen (`minimap` true, snap mati) dan toolbar komponen mengatur snap/grid/minimap. `resetDemo` tidak lagi menyentuh preferensi tampilan (minimap/snap), hanya data + state + seleksi + error.
4. **Aksi demo di footer** — `Try a rejected connection` (ghost) memicu toast penolakan self-loop yang sudah ada; `Reset demo` (ghost, ikon `RotateCcw`) memulihkan seed 5 node / 4 edge, `State` kembali `Populated`, seleksi/inspector ditutup, dan error eksternal hilang. Tidak ada tombol `destructive` di halaman demo.
5. **Kanvas lebar penuh tanpa `Card`** — `FlowEditor` tidak lagi dibungkus `Card`/grid; `ariaLabel="Flow editor demo"`, `emptyActionLabel="Add a node"` dan `onEmptyAction` (menambah node pertama dari palette) agar state `Empty` punya aksi English yang jelas. `loading`, `error`, `onRetry` dipertahankan.
6. **Docs terbuka** — `Try it` memuat 6 langkah yang sama kata per kata, `max-w-prose`, judul langkah tebal. `Keyboard & screen readers` mendokumentasikan perilaku yang benar-benar ada di komponen (Tab fokus node, Enter/Space seleksi, Delete/Backspace hapus, Enter di handle untuk mulai/selesaikan koneksi, Escape batal/tutup sheet, Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z atau Ctrl/Cmd+Y redo) + catatan a11y (role node, hit-area handle 48px, live region, sheet inspector). `Drop it in` memuat kontrak controlled (`nodes/edges` + handler, `onSelectionChange`/`onDelete`, `paletteItems`/`onAddFromPalette`, `isValidConnection`, `loading/error/onRetry`, `minimap` default true lewat toolbar, `snapToGrid`/`gridSize`) + `CodeBlock` `flow-page.tsx`.
7. **Test halaman** — `page.test.tsx` menambah lock: tidak ada `Switch` minimap / tombol Snap halaman, `State` segmented mengubah demo (loading/empty/error) dan status footer, hitungan + `selected` di footer, urutan kanvas sebelum `Try it`, dan `Reset demo` memulihkan seed setelah node ditambah.

## Tasks (jalur small-fix)

- [x] Rombak `page.tsx`: eyebrow `UX Recipe Scenario` + ikon `Workflow`, copy `PageHeader` kegunaan, root `space-y-10`, hapus toolbar lama (PaletteSwitcher/Switch/Snap/6 tombol), `DemoControl` State segmented, `FlowEditor` lebar penuh tanpa `Card`, footer `role="status"` + `Try a rejected connection` + `Reset demo` ghost, `emptyActionLabel`/`onEmptyAction` English.
- [x] Tambah `_components/flow-docs.tsx` (data + section `Try it` 6 langkah, keyboard + a11y notes, kontrak prop + CodeBlock).
- [x] Perbarui `page.test.tsx` (kontrol ganda hilang, State segmented, status footer, urutan demo sebelum Try it, Reset demo memulihkan seed).
- [x] Tulis `docs/cr/cr-106-flow-editor-component.md` (draft) untuk temuan komponen.
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, `NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run "src/app/(docs)/patterns/flow-editor/page.test.tsx"`, `pnpm -C apps/showcase exec vitest run src/test/visual-language-guard.test.ts`.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | CR ini halaman saja; `text-micro`/`text-[10px]`, permukaan `MiniMap` light mode, ruang kosong palette, fit-view mobile, dan semantik prop `snapToGrid` menjadi CR-106 (komponen) | Diskusi 2026-11-26 memisahkan CR komponen dari CR halaman. Perubahan ukuran teks/geometri kanvas berdampak ke semua konsumen `FlowEditor` dan butuh test komponen sendiri (ditetapkan user 2026-12-13: "yang component boleh donk dibuat cr nya"). |
| 2 | `Switch` minimap + label tema + tombol Snap halaman dihapus, bukan dipindah | Dua pengatur untuk satu state (temuan #1/#4); tombol Snap halaman bahkan tidak berfungsi. Toolbar komponen satu-satunya pengatur, sama dengan CR-103 (view switcher) dan CR-104 (minimap). |
| 3 | "Invalid edge" menjadi ghost action `Try a rejected connection` di footer demo | Aksi ini simulasi penolakan koneksi (toast), bukan state error; tombol `destructive` di bar atas membuatnya tampak aksi berbahaya utama. Ghost di footer menjaga satu fokus: kanvas. |
| 4 | Docs memuat `Try it`, `Keyboard & screen readers`, dan `Drop it in` | Instruksi 6 langkah harus tetap ada (dipindah ke bawah demo), perilaku keyboard nyata di komponen layak didokumentasikan, dan kontrak controlled adalah inti pemakaian `FlowEditor`. Mengikuti kerangka pilot CR-096/099/103/104. |
| 5 | Copy Indonesia di komponen tidak disentuh | Sudah tercatat di inventaris CR-093 (`cr-093-leftover.md`) sebagai CR copy terpisah; CR halaman hanya memakai label English. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA (tidak ada kombinasi warna baru; ghost button di atas `background`).
- [x] Perilaku Radix/a11y tidak rusak (`DemoControl` `SegmentedControl`, sheet inspector, live region `role="status"`).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, dan error relevan tersedia (`State` segmented + perilaku komponen).
- [x] Showcase/docs diperbarui (`SectionHeading`, `CodeBlock`, `SegmentedControl`, `Kbd` milik DS).
- [x] `pnpm typecheck`, `pnpm lint` pass; suite showcase 199/199 hijau; `pnpm test` gagal hanya pada `rte-link-save` yang merupakan flaky baseline (tercatat di `docs/STATUS.md`), bukan regresi CR ini.

## Eksekusi

Branch: `cr-105-patterns-flow-editor-page`
Commit: `feat: uplift halaman patterns flow editor [CR-105]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
