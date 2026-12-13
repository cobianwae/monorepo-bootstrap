# CR-106 — Komponen FlowEditor: keterbacaan, permukaan minimap, palette, fit-view, semantik snap

**Status:** approved (disetujui user 2026-12-13)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/flow-editor.md`) + verifikasi kode 2026-12-13; temuan komponen yang dikeluarkan dari CR-105 atas permintaan user 2026-12-13 ("yang component boleh donk dibuat cr nya")
**Ref:** `docs/design/visual-language.md` (type scale, Color Roles), CR-105 (CR halaman Flow Editor), CR-094/CR-095 (payung), `packages/ui/src/components/canvas/flow-editor.tsx`

## Temuan

Semua temuan berada di dalam `packages/ui`, bukan halaman showcase. Lokasi: `packages/ui/src/components/canvas/flow-editor.tsx` kecuali disebut lain. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_flow-editor__*`.

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `flow-editor.tsx:422,424` + `packages/ui/src/styles.css:21–27` | **Label status node 10px.** `text-micro` = 0.625rem (10px), uppercase, `letter-spacing 0.125em`, mono; dipakai label status node dan teks "disabled". Di bawah lantai type scale (`text-xs` 0.75rem), dan pada fit-view mobile label jadi tidak terbaca. | Status node memakai `text-xs text-muted-foreground` (tanpa uppercase/letter-spacing mono) atau `text-xs` dengan titik status sebagai pembeda. Utility `text-micro` **tidak** diubah: dipakai sengaja di sidebar showcase dan CRM briefing. |
| 2 | minor | `flow-editor.tsx:582,592,598` | **Glyph zoom 10px.** `text-[10px]` untuk `−`, `+`, dan `1:1` — nilai literal, di bawah type scale dan melanggar larangan `text-[Npx]`. | Ganti ketiganya dengan `text-xs` (glif `−`/`+` boleh `text-sm leading-none` bila terlihat kecil), hapus `text-[10px]`. |
| 3 | major | `flow-editor.tsx:939–952` | **MiniMap tanpa permukaan di light mode.** `className="!border-border !bg-card"` menempelkan permukaan kartu ke kanvas yang juga `bg-background`, tanpa bayangan; hasilnya kotak biru `nodeColor="var(--primary)"` mengambang tanpa bingkai yang terbaca dan menutupi node di sudut. | Beri elevasi dan bingkai: `!rounded-md !border-border !bg-card shadow-sm`, dan `maskColor` dari `--background` tetap. Opsional: `nodeColor="var(--muted-foreground)"` agar minimap terbaca sebagai navigasi, bukan aksen aksi. Ukuran/offset dari tepi kanvas diputuskan saat implementasi (target tidak menutupi dua node terakhir). |
| 4 | minor | `flow-editor.tsx:481,881` | **Palette menyisakan ruang kosong.** `className="w-full md:w-64"` tetap 256px walau isi palette hanya dua item (demo), sehingga kanvas kehilangan lebar dan sisa ruang kosong menonjol. Pencarian tanpa hasil hanya mengosongkan daftar tanpa pesan. | Lebar palette mengikuti konten pada layar ≥md (`md:w-56` atau `md:max-w-64 md:shrink-0`) dan tampilkan empty state singkat (`text-sm text-muted-foreground`) saat `filtered.length === 0` — pola empty state DS, bukan daftar kosong. |
| 5 | major | `flow-editor.tsx:916–917` | **Fit-view mobile berakhir ~41%.** `fitView` + `padding: 0.2` mengecilkan seluruh graf ke lebar kanvas 390px sehingga label node tak terbaca; pengguna harus zoom manual sebelum bisa bekerja. | Di layar sempit, jangan paksa seluruh graf muat: clamp zoom hasil fit ke minimum yang masih terbaca (mis. `minFitZoom = 0.75`) dan biarkan pan, atau matikan `fitView` otomatis di bawah breakpoint `md` dan mulai pada zoom 100% di node pertama. Keputusan perilaku diambil saat implementasi + dicek di 390px. |
| 6 | minor | `flow-editor.tsx:1049,1553,1634` vs `FlowEditorProps.snapToGrid` | **Semantik prop `snapToGrid` hanya nilai awal.** Prop dibaca sebagai `useState(snapToGrid ?? false)` lalu diubah toolbar komponen; halaman yang mengontrol ulang prop tidak mengubah kanvas (sumber tombol Snap mati di halaman flow-editor). Tidak terdokumentasi di nama prop. | Samakan nama dengan makna: `defaultSnapToGrid` (mengikuti `defaultNodes`/`defaultEdges`), atau jadikan controlled (`snapToGrid` + `onSnapToGridChange`) bila konsumen butuh mengontrolnya. **Perubahan API publik → butuh konfirmasi user** sebelum eksekusi. |
| 7 | major | `flow-editor.tsx:1534–1551` | **Tambah node menumpuk multi-selection (uncontrolled).** `handleAddFromPalette` menambah node `selected: true` tanpa men-deselect node lama, sehingga setelah dua kali tambah ada dua node terpilih dan drag satu node menggeser keduanya. Node juga diletakkan di titik yang sama (viewport center) sehingga bertumpuk. Bukan bug halaman: halaman `patterns/flow-editor` sudah diperbaiki di CR-107, konsumen uncontrolled lain belum. | Deselect semua node sebelum menambah node baru (node baru satu-satunya yang terpilih) dan beri offset posisi bertingkat (mis. 24px per tambahan) agar tidak bertumpuk. Menyentuh perilaku semua konsumen → eksekusi setelah konfirmasi user. |

Catatan di luar CR ini: copy Indonesia di komponen (`Cari jenis node…`, `Handle keluaran/masuk`, `Perkecil`/`Perbesar`, `Atur 100%`, `Buka kunci interaksi`, "Tambah node pertama") tetap menjadi wilayah CR copy terpisah sesuai inventaris `docs/cr/cr-093-leftover.md`; CR ini tidak menyentuh copy.

## Perubahan yang Diusulkan

- `packages/ui/src/components/canvas/flow-editor.tsx`: label status node `text-xs text-muted-foreground` (dot tetap pembeda status), glyph zoom `text-xs`, permukaan `MiniMap` (`!rounded-md` + `shadow-sm`, `nodeColor` ke `muted-foreground`), lebar palette `md:w-56` + empty state pencarian, `fitViewOptions.minZoom = 0.75` di bawah `md`, prop `defaultSnapToGrid` (alias `snapToGrid` deprecated), dan deselect + offset 24px pada `handleAddFromPalette` uncontrolled.
- `packages/ui/src/components/canvas/flow-editor.test.tsx`: test label status/glyph zoom, permukaan minimap, empty state pencarian, `defaultSnapToGrid` + alias, dan tambah dua node (satu terpilih, posisi berselisih 24px).
- Tidak ada perubahan token, dependency, atau utility global (`text-micro` dipertahankan).
- Dampak: seluruh konsumen `FlowEditor` ikut berubah tampilannya; perilaku berubah hanya pada penambahan node uncontrolled (deselect + offset) dan nama prop snap (aditif, alias dipertahankan).

## Tasks (jalur small-fix)

- [x] Ganti label status node ke `text-xs text-muted-foreground` dan glyph zoom `text-xs`; hapus `text-[10px]`.
- [x] Perbaiki permukaan `MiniMap` (border, rounded, shadow) dan cek light/dark.
- [x] Rapikan lebar palette + empty state pencarian.
- [x] Perbaiki fit-view layar sempit dan verifikasi pada 390px.
- [x] Terapkan `defaultSnapToGrid` dengan alias `snapToGrid` deprecated.
- [x] Deselect node lain + offset posisi pada `handleAddFromPalette` uncontrolled (temuan #7).
- [x] Tambah/perbarui test komponen terkait.
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, test komponen `flow-editor.test.tsx`, visual-language guard, `pnpm -C apps/showcase build`.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Temuan komponen dipisah dari CR-105 ke CR ini | Perubahan ukuran teks, geometri kanvas, dan prop publik berdampak ke semua konsumen `FlowEditor`; perlu test komponen sendiri dan tidak boleh menumpang CR halaman (ditetapkan user 2026-12-13). |
| 2 | Utility `text-micro` tidak diubah; hanya pemakaian di node `FlowEditor` | Utility dipakai sengaja di sidebar showcase dan CRM briefing (label uppercase mono); masalahnya konteks pemakaian di node, bukan definisi utility. |
| 3 | Copy Indonesia tidak disentuh di CR ini | Sudah terinventaris di `cr-093-leftover.md` sebagai CR copy terpisah. |
| 4 | Prop snap dinamai `defaultSnapToGrid`; `snapToGrid` dipertahankan sebagai alias deprecated | Nama lama menjanjikan kontrol penuh padahal hanya nilai awal. Alias menjaga konsumen lama (`flow-editor.test.tsx`, konsumen luar) tetap kompilasi tanpa perubahan perilaku; API baru bersifat aditif, bukan breaking. |
| 5 | Fit-view sempit di-clamp lewat `fitViewOptions.minZoom = 0.75` (bukan mematikan `fitView`) | Clamp menjaga orientasi graf (masih terlihat keseluruhan arah) sambil menahan label tetap terbaca; mematikan fit-view di bawah `md` membuat posisi awal bergantung state viewport yang belum ada. Diverifikasi di 390px. |
| 6 | Offset tambah node 24px dengan siklus 6 (sama dengan perbaikan halaman CR-107) | Menjaga konsistensi perilaku controlled (halaman) dan uncontrolled (komponen); siklus 6 mencegah node keluar kanvas pada penambahan berulang. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA (label status memakai `text-muted-foreground`; minimap berbingkai + berbayang).
- [x] Perilaku Radix/a11y tidak rusak (hit-area handle, role node, live region).
- [x] API `cva` dan export `@ds/ui` konsisten (`defaultSnapToGrid` aditif; `snapToGrid` deprecated).
- [x] State loading, empty, dan error relevan tersedia (termasuk empty hasil pencarian palette).
- [x] Showcase/docs diperbarui bila perlu (tidak ada perubahan copy halaman).
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass (lihat Eksekusi).

## Eksekusi

Branch: `cr-106-flow-editor-component`
Commit: `fix: rapikan keterbacaan dan permukaan FlowEditor [CR-106]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
