# CR-104 — Patterns: halaman Org Chart Studio

**Status:** done (ditetapkan user 2026-12-12)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/org-chart-studio.md`, verdict `buruk`, 5 major / 3 minor) + verifikasi kode & screenshot 2026-12-12; arah disetujui user 2026-12-12
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/org-chart-studio/page.tsx`

## Konteks

Halaman `patterns/org-chart-studio` adalah halaman keempat **Gelombang 2** seri Patterns per halaman (setelah CR-100 Permission Matrix, CR-101 Product Tour, dan CR-103 Calendar). Bentuk halamannya adalah *kanvas editor struktur organisasi yang bisa dimanipulasi*: inti halamannya `OrgChartStudio` itu sendiri, bukan panel pengaturan bergaya form yang mendahului kanvas. CR ini membereskan temuan komposisi, hierarki, dan kontrol dari audit di sisi halaman showcase tanpa mengubah API `packages/ui`.

Catatan verifikasi 2026-12-12 terhadap kode saat ini:

- Temuan audit masih berlaku: panel kontrol `Card` bergaya form mendahului kanvas (`_components/studio-demo-panel.tsx:65–156`), belum ada `page.test.tsx` di route ini, dan section referensi di bawah demo masih berupa 13 kartu kecil berbingkai (`_components/studio-shortcuts.tsx:44–72`).
- Eyebrow masih `"UX Recipe"` (`page.tsx:140–141`) — belum `"UX Recipe Scenario"` sesuai CR-094 Keputusan 7 yang sudah dikunci untuk seluruh route Patterns. Perbaikannya masuk CR ini sebagai koreksi copy satu kata, bukan membuka ulang keputusan.
- Komponen `OrgChartStudio` sudah punya pengatur minimap sendiri: tombol `Hide minimap`/`Show minimap` di toolbar (`packages/ui/src/components/canvas/org-chart-studio.tsx:2393–2395`) dengan state tampilan internal yang tersinkron prop `minimap` (`:1812–1817`). Kontrol `Minimap On/Off` di panel halaman murni duplikasi.
- Empat temuan audit berada di dalam komponen, bukan halaman: nama/jabatan node terpotong di kartu tetap `h-[84px] w-[240px]` (`org-chart-studio.tsx:777–925`), `MiniMap` bawaan menimpa kartu dan terpotong tepi kanvas (`:1121–1131`), `SegmentedControl` terpotong saat lebih lebar dari kontainer (`packages/ui/src/components/form/segmented-control.tsx:36`), dan toolbar komponen menempel ke teks hint (`org-chart-studio.tsx:2366–2397`) termasuk teks node ±5px di mobile. Keempatnya **di luar scope** CR ini (Keputusan 1).

## Temuan

Lokasi utama: `apps/showcase/src/app/(docs)/patterns/org-chart-studio/`. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_org-chart-studio__*` (light 1440, dark 1440, mobile 390).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `packages/ui/src/components/canvas/org-chart-studio.tsx:777–925` | **D2.7/D6 Nama & jabatan node terpotong.** Nama tampil "Ratn…", "Bim…", "Eko …", jabatan wrap 2 baris terjepit di samping avatar dan `Badge shrink-0` pada zoom 126%; informasi utama halaman justru tak terbaca. | **Di luar scope CR ini.** Dicatat sebagai input CR komponen `OrgChartStudio` terpisah (Keputusan 1): kartu menyesuaikan konten atau lebih lebar, badge ke baris kedua, lebar minimum kolom nama. CR halaman tidak menyentuh `packages/ui`. |
| 2 | major | `packages/ui/src/components/canvas/org-chart-studio.tsx:1121–1131` | **D1.3 Minimap menimpa kartu.** `MiniMap` default React Flow tanpa offset/ukuran menimpa kartu "Nina H" dan terpotong tepi kanan kanvas (light & dark). | **Di luar scope CR ini.** Dicatat bersama temuan #1 untuk CR komponen yang sama (offset dari tepi, ukuran lebih kecil, atau sembunyikan bila kanvas sempit). |
| 3 | major | `_components/studio-demo-panel.tsx:31,65–156`, `page.tsx:146–166` | **D1.4/D5.2 Panel kontrol bergaya form mendahului kanvas.** `Card` ±300px berisi label uppercase `text-xs font-semibold tracking-wider`, hint per state ("Canvas with controls and minimap"), `Search`, `Minimap`, divider, dan meta "6 people · 3 levels · 3 departments" sebelum pengguna melihat diagram. Ditambah heading section `Interactive demo` + deskripsi yang mengulang judulnya (`page.tsx:147–151`), informasinya satu tetapi headingnya berlapis. | Kanvas adalah blok pertama setelah `PageHeader`. Hapus `Card` + heading section demo; kontrol simulasi yang tersisa menjadi satu bar ringkas tanpa bingkai di atas kanvas, menyatu sebagai satu unit demo. Hint per state hidup sebagai teks status di bar itu; meta hitungan pindah ke footer demo. |
| 4 | major | `packages/ui/src/components/canvas/org-chart-studio.tsx:2366–2397` vs `_components/studio-demo-panel.tsx:130–146` | **D6.1/D1.3 Toolbar komponen lepas & minimap ganda.** Toolbar bawaan [Undo][Redo][Hide minimap] menempel ke teks hint di atas bingkai kanvas; di halaman, `Minimap On/Off` mengatur hal yang sama dengan tombol `Hide/Show minimap` milik komponen. Mobile: hint terpotong. | Bagian halaman: hapus kontrol `Minimap` dari halaman (Keputusan 2) — toolbar komponen satu-satunya pengatur minimap. Bagian komponen (toolbar menempel hint, hint terpotong di mobile): **di luar scope**, dicatat bersama temuan #1/#2 untuk CR komponen. |
| 5 | major | `_components/studio-shortcuts.tsx:42–72` | **D2.2/D5.2 Referensi sebagai 13 kartu berbingkai.** `Keyboard & accessibility` (h2) → `Keyboard shortcuts` (h3) → 9 kartu kbd, lalu `Accessibility notes` (h3) → 4 kartu berjudul `text-sm`; tiga level heading dan 13 bingkai untuk teks referensi pendek, dengan sel grid kosong di akhir. | Shortcut menjadi tabel/`dl` 2 kolom (kombinasi `Kbd` — aksi) tanpa kartu per baris; accessibility notes menjadi daftar teks dengan istilah tebal, tanpa kartu. Satu `SectionHeading` h2 untuk seluruh section. |
| 6 | minor | `page.tsx:150,195` | **D2.2 Deskripsi section mengulang judul.** "Switch states to see how the studio behaves, then edit the chart below." di bawah `Interactive demo`; "6 steps from reading the chart to starting over." di bawah `Try it` — keduanya tidak menambah informasi (deskripsi opsional menurut `visual-language.md`). | Hapus kedua deskripsi. Judul section yang dipertahankan berdiri sendiri. |
| 7 | minor | `page.tsx:194–203`, `_components/studio-demo-data.ts:181–188` | **D1.5 Langkah `Try it` selebar kontainer.** Paragraf langkah padat selebar ±1000px (±150 karakter per baris), di atas rentang baca 45–75 karakter. | Batasi daftar langkah dengan `max-w-prose`; aksi tiap langkah tetap ditebalkan lewat judul langkah yang sudah ada. Isi dan urutan 6 langkah tidak berubah. |
| 8 | minor | `_components/studio-demo-panel.tsx:69–84`, `packages/ui/src/components/form/segmented-control.tsx:36` | **D6.6 Segmented `State` terpotong di mobile.** Pada 390px item `Empty`, `Invalid`, `External error` tak terlihat; item `whitespace-nowrap` tanpa penanganan overflow di komponen. Di halaman, bungkus `max-w-full overflow-x-auto` sudah ada tetapi pembaca mobile tidak tahu ada item di luar layar. | Bagian halaman: bar demo baru mempertahankan bungkus scroll horizontal yang sama (pola pilot) — tidak ada regresi dari CR ini. Perbaikan komponen (scroll/wrap/fit) **di luar scope**, dicatat untuk CR komponen `SegmentedControl` terpisah (Keputusan 1). Teks node kanvas ±5px di mobile juga temuan komponen (fit-to-view), dicatat bersama temuan #1. |

## Perubahan yang Diusulkan

Hanya di `apps/showcase/src/app/(docs)/patterns/org-chart-studio/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/org-chart-studio/page.tsx` (dirombak sesuai struktur di bawah; eyebrow menjadi `UX Recipe Scenario`)
- `apps/showcase/src/app/(docs)/patterns/org-chart-studio/_components/studio-demo-panel.tsx` (dirombak menjadi bar kontrol tanpa `Card`, atau dihapus dan dilipat ke `page.tsx` mengikuti pola pilot — lihat Detail perilaku 1)
- `apps/showcase/src/app/(docs)/patterns/org-chart-studio/_components/studio-shortcuts.tsx` (kartu referensi menjadi tabel shortcut + daftar a11y tanpa bingkai)
- `apps/showcase/src/app/(docs)/patterns/org-chart-studio/_components/studio-recipe.tsx` (menjadi `Drop it in`: kontrak prop + `CodeBlock`)
- `apps/showcase/src/app/(docs)/patterns/org-chart-studio/page.test.tsx` (baru: render kanvas tanpa panel `Card`/kontrol minimap halaman, DemoControl `State` mengubah demo, subkontrol `Invalid data` hanya saat `Invalid`, footer status + `Reset demo` memulihkan seed)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario            (dari "UX Recipe", CR-094 Keputusan 7)
  Org Chart Studio
  Build and edit an org chart on a canvas: add, move, delete and
  undo, with search and a full keyboard path. Your page owns the
  data; the component never fetches or saves on its own.
  (copy PageHeader tidak berubah selain eyebrow)
─────────────────────────────────────────────────────────────────────────────

<section aria-label="Interactive demo" className="space-y-4">
  State: [ Populated | 40 people | Loading | Empty | Invalid | External error ]
         (DemoControl berlabel + SegmentedControl, pola pilot RTE/IC;
          flex flex-wrap gap-x-6 gap-y-4, tanpa Card/fieldset/border;
          bungkus max-w-full overflow-x-auto dipertahankan)
  Invalid data: [ Duplicate ID | Missing parent | Cycle ]
         (hanya tampil saat State = Invalid)
  Search: [ Name, title or department, e.g. engineer        ]
         (Input + Label yang sama; pencarian adalah fitur demo,
          bukan kontrol simulasi — tetap di bar demo)

┌─ OrgChartStudio (satu-satunya permukaan demo) ─────────────────────────────┐
│ [Undo] [Redo] [Hide minimap]  Ctrl+Z undo · …   (toolbar komponen, utuh)   │
│  kartu node …                    (nama terpotong = temuan komponen, #1)     │
│                                          (minimap menimpa = komponen, #2)  │
└─────────────────────────────────────────────────────────────────────────────┘
  footer demo (flex flex-wrap justify-between, pola footer RTE):
  role="status" text-sm: 6 people · 3 levels · 3 departments
                         (saat mencari: status hasil pencarian yang sama)
                         [ ⟳ Reset demo ]  (ghost, kanan)
  (Alert External error tetap di antara bar kontrol dan kanvas,
   dengan Try again yang menutupnya — perilaku lama dipertahankan)
</section>

Try it                              ← SectionHeading h2, tanpa deskripsi
  6 langkah yang sama (STUDIO_STEPS tidak berubah isi/urutan),
  daftar dibatasi max-w-prose, judul langkah tebal.

Keyboard & screen readers           ← SectionHeading h2, tanpa h3/kartu
  Grid pola pilot (RTE/IC): dl shortcut lg:col-span-2 — 9 baris
  kombinasi Kbd — aksi dalam satu bingkai dl (bukan 9 kartu);
  dl catatan aria lg:col-span-3 — Screen reader, Live regions,
  Focus, Motion and touch sebagai istilah tebal + teks.

Drop it in                          ← SectionHeading h2 (menggantikan
  "Integration recipe"), grid lg:grid-cols-5 pola pilot:
  kontrak dl border-l highlight lg:col-span-2 — data/onChange
  (halaman pemilik data), expandedIds/onExpandedChange,
  highlightedIds (pencarian milik konsumen), loading,
  emptyActionLabel/onEmptyAction, minimap (default true;
  toolbar komponen pengaturnya) —
  + CodeBlock filename="org-page.tsx" lg:col-span-3 (resep
  STUDIO_RECIPE yang sama).
```

### Detail perilaku

1. **Demo-first, satu unit, ritme pilot** — Section demo memakai pola persis pilot RTE/Image Cropper dan CR-103: `<section aria-label="Interactive demo" className="space-y-4">`, bar kontrol `flex flex-wrap gap-x-6 gap-y-4` di atas demo, footer readout + `Reset demo` di bawahnya, semua di dalam ritme root `space-y-10`. Heading section `Interactive demo` dan deskripsinya dihapus (temuan #3/#6): `PageHeader` sudah menamai halaman, dan bar kontrol + kanvas terbaca sebagai satu unit tanpa judul perantara. `DemoControl` lokal halaman disalin dari pola pilot (label `text-sm font-medium text-muted-foreground` + `SegmentedControl` `max-w-full overflow-x-auto`), bukan import antar-halaman. Panel lama boleh dirombak di tempat atau dilipat ke `page.tsx`; yang dikunci adalah hasil visual dan perilakunya, bukan lokasi filenya.
2. **Kontrol demo = State + Invalid data + Search** — `State: [Populated | 40 people | Loading | Empty | Invalid | External error]` memetakan `StudioDemoKind` yang sama persis (termasuk efek samping `handleKindChange`: dataset 40 orang, seed kembali, error eksternal). Subkontrol `Invalid data` hanya tampil saat `State = Invalid`. Hint per state yang lama tampil di panel ("Canvas with controls and minimap", dst.) menjadi teks `role="status"` satu baris di bar kontrol — bukan dihapus, karena hint itulah penjelasan tiap state. `Search` tetap `Input` berlabel dengan placeholder yang sama; ia fitur demo (menghitung `highlightedIds`), bukan kontrol simulasi, jadi tetap di bar demo dan bukan pindah ke `Drop it in` — kontrak pencariannya didokumentasikan di sana.
3. **Minimap keluar dari halaman** — Kontrol `Minimap On/Off`, state `minimap`, dan prop `minimap` dari halaman dihapus; `OrgChartStudio` berjalan dengan default komponen (`minimap = true`) dan tombol `Hide/Show minimap` di toolbar komponen menjadi satu-satunya pengatur (Keputusan 2). `resetDemo` tidak lagi menyentuh minimap — preferensi tampilan pengguna tidak direset oleh reset data.
4. **Footer demo menggantikan bar meta panel** — Satu baris footer `flex flex-wrap items-center justify-between gap-2` (pola footer RTE/CR-103): `role="status"` (`text-sm`) di kiri menampilkan ringkasan data yang sama seperti meta lama (`6 people · 3 levels · 3 departments`, dihitung dari data tampil termasuk state `Invalid`/`Empty`), dan saat pencarian aktif menampilkan status pencarian yang sama seperti teks di bawah `Search` lama (`… results. Ancestor paths open automatically.` / `No results.`). Tombol ghost `Reset demo` (`RotateCcw`, `size="sm"`) di kanan. Divider panel, label uppercase bergaya form, dan kartu panel hilang seluruhnya.
5. **Reset demo** — Perilaku lama dipertahankan persis: memulihkan seed 6 orang, membersihkan pencarian, `State` kembali `Populated`, `Invalid data` kembali `Duplicate ID`, error eksternal ditutup. Satu-satunya perubahan: minimap tidak lagi direset (Detail 3).
6. **Docs terbuka, bukan kartu referensi** — Mengikuti pilot: `Try it` mempertahankan 6 langkah dan isinya, dibatasi `max-w-prose` (temuan #7), tanpa deskripsi penghitung langkah. `Keyboard & screen readers` memakai grid pola pilot RTE/IC: satu `dl` shortcut berbingkai sebagai satu kesatuan (kombinasi `Kbd` — aksi, 9 baris yang sama) + `dl` catatan a11y (4 catatan yang sama, istilah tebal), tanpa h3 dan tanpa 13 kartu (temuan #5). `Integration recipe` menjadi `Drop it in`: kontrak prop `border-l highlight` + `CodeBlock` resep yang sama; deskripsi resep lama ("The component never fetches or saves…") hidup di dalam kontrak, bukan sebagai deskripsi section.
7. **Eyebrow dikoreksi** — `eyebrow="UX Recipe"` menjadi `"UX Recipe Scenario"` dan ikon eyebrow dipertahankan apa adanya (perilaku `PageHeader` tidak berubah; koreksi copy mengikuti CR-094 Keputusan 7 yang sudah dikunci untuk seluruh route Patterns).
8. **Test halaman baru** — `page.test.tsx` mengunci perilaku CR: kanvas ter-render tanpa `Card` panel dan tanpa kontrol `Minimap` versi halaman, DemoControl `State` (termasuk `Loading`/`Empty`/`Invalid`/`External error`) mengubah demo, subkontrol `Invalid data` hanya muncul saat `Invalid`, pencarian mengumumkan jumlah hasil di footer, dan `Reset demo` memulihkan seed setelah data diubah.

## Tasks (jalur small-fix)

- [x] Rombak `apps/showcase/src/app/(docs)/patterns/org-chart-studio/page.tsx` dan `_components/studio-demo-panel.tsx` (demo-first satu unit pola pilot: section `Interactive demo` `space-y-4` tanpa heading/deskripsi section, DemoControl `State`/`Invalid data` segmented tanpa `Card`, `Search` tetap di bar demo, kontrol `Minimap` + state/prop halaman dihapus, footer `role="status"` ringkasan/status pencarian + `Reset demo`, eyebrow `UX Recipe Scenario`).
- [x] Rombak `_components/studio-shortcuts.tsx` (satu `SectionHeading` h2, tabel shortcut 2 kolom tanpa kartu per baris, catatan a11y sebagai daftar istilah tebal) dan batasi `Try it` dengan `max-w-prose` tanpa deskripsi.
- [x] Ubah `_components/studio-recipe.tsx` menjadi `Drop it in` (kontrak prop `border-l highlight` `lg:col-span-2` + `CodeBlock` resep `lg:col-span-3`, pola pilot).
- [x] Tambah `apps/showcase/src/app/(docs)/patterns/org-chart-studio/page.test.tsx` (tanpa panel `Card`/kontrol minimap halaman, DemoControl `State` mengubah demo, `Invalid data` kondisional, footer status pencarian, `Reset demo` memulihkan seed).
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, `NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run src/app/\(docs\)/patterns/org-chart-studio/page.test.tsx`, `pnpm -C apps/showcase exec vitest run src/test/visual-language-guard.test.ts`.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | CR ini halaman saja; nama node terpotong, minimap menimpa kartu, toolbar–hint komponen, `SegmentedControl` overflow, dan fit-to-view/teks mobile di `OrgChartStudio` menjadi input CR komponen terpisah (ditetapkan user 2026-12-12) | Diskusi 2026-11-26 memisahkan CR komponen dari CR halaman. Mengubah geometri kartu node dan `MiniMap` menyentuh `packages/ui` dan berdampak ke semua konsumen komponen — perlu audit + test komponen sendiri, bukan penumpang CR halaman. Daftar input komponennya sudah terinventaris di `docs/discussions/2026-11-26-patterns-ui-per-page.md` bagian "CR non-halaman". |
| 2 | Kontrol `Minimap` halaman dihapus, bukan dipindah (ditetapkan user 2026-12-12) | Toolbar `OrgChartStudio` sudah punya `Hide/Show minimap` dengan state internal tersinkron prop (`org-chart-studio.tsx:1812–1817,2393–2395`). Mempertahankan versi halaman berarti dua pengatur untuk satu state (temuan #4) — pola yang sama dengan penghapusan view switcher ganda di CR-103. |
| 3 | Struktur docs mengikuti pola pilot: `Drop it in` dengan kontrak prop (ditetapkan user 2026-12-12) | Konsistensi yang diseragamkan adalah ritme dan kerangka demo/docs, bukan isi: langkah `Try it` dan 9 shortcut + 4 catatan a11y khas halaman ini dipertahankan kata per kata, hanya wadahnya yang berubah dari kartu generik menjadi tabel/daftar terbuka dan kontrak prop yang bisa disalin. |
| 4 | `Search` tetap di bar demo; hint per state tetap tampil sebagai status bar kontrol | Pencarian adalah fitur demo yang efeknya langsung terlihat di kanvas (ring, badge `Match`, jalur leluhur) — beda dari prop jarang dipakai yang dipindah ke `Drop it in` di CR-103. Hint per state adalah satu-satunya penjelasan perbedaan enam state; menghapusnya membuat `SegmentedControl` tak berkonteks. |
| 5 | Heading section `Interactive demo` dihapus; footer demo menampung ringkasan data | Satu informasi (demo) tidak perlu dua lapis judul (`PageHeader` + h2 + deskripsi). Ini cacat yang paling disorot user di seri ini ("informasi cuma satu tapi heading berlapis2"). Ringkasan "6 people · 3 levels · 3 departments" adalah readout data tampil, tempatnya di footer unit demo bersama `Reset demo` — bukan di panel pengaturan. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA.
- [x] Perilaku Radix/a11y tidak rusak (toolbar komponen, `role="status"`, jalur keyboard kanvas, dan accessible tree tidak berubah).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, dan error relevan tersedia (DemoControl `State`: Loading/Empty/Invalid/External error + perilaku komponen).
- [x] Showcase/docs diperbarui (`SectionHeading`, `CodeBlock`, `SegmentedControl` milik komponen).
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-104-patterns-org-chart-studio-page`
Commit: `feat: uplift halaman patterns org chart studio [CR-104]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
