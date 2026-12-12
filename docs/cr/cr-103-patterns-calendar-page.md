# CR-103 — Patterns: halaman Calendar

**Status:** done (ditetapkan user 2026-12-12)
**Sumber:** audit visual Patterns 2026-11-26 (`findings/calendar.md`, verdict `buruk`, 6 major / 2 minor) + verifikasi kode & screenshot 2026-12-12; arah disetujui user 2026-12-12
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/calendar/page.tsx`

## Konteks

Halaman `patterns/calendar` adalah halaman ketiga **Gelombang 2** seri Patterns per halaman (setelah CR-100 Permission Matrix dan CR-101 Product Tour). Bentuk halamannya adalah *satu kalender kerja yang bisa dimanipulasi*: inti halamannya `EventCalendar` itu sendiri, bukan panel pengaturan bergaya form yang mendahului kalender. CR ini membereskan temuan komposisi, hierarki, dan kontrol dari audit di sisi halaman showcase tanpa mengubah API `packages/ui`.

Catatan verifikasi 2026-12-12 terhadap `page.tsx` saat ini:

- Eyebrow sudah `"UX Recipe Scenario"` (CR-094 Keputusan 7) — tidak dibuka lagi.
- Temuan audit masih berlaku persis: panel kontrol 3 fieldset berborder mendahului kalender (`page.tsx:148–297`), readout debug tampil di atas demo (`:272–293`), belum ada `page.test.tsx` di route ini.
- `EventCalendar` sudah punya toolbar lengkap sendiri (navigasi periode, label periode, legend kategori, `SegmentedControl` view; `packages/ui/src/components/data-display/event-calendar.tsx:1290–1342`) — kontrol view/periode di panel halaman murni duplikasi.
- Dua temuan audit berada di dalam komponen `EventCalendar`, bukan halaman: teks `text-[9px]/[10px]/[11px]` (12 titik di `event-calendar.tsx`) dan legend kategori berupa `Badge` pill jenuh (`event-calendar.tsx:1318–1326`). Keduanya **di luar scope** CR ini (Keputusan 2).

## Temuan

Lokasi utama: `apps/showcase/src/app/(docs)/patterns/calendar/page.tsx`. Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_calendar__*` (light 1440, dark 1440, mobile 390).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `page.tsx:148–297` | **D1.1/D1.2 Panel kontrol mendahului kalender.** Card berisi 3 `fieldset` berborder (`View & period`, `Schedule`, `Data & state`) + readout menempati ±570px sebelum kalender (mobile: kalender baru di y≈1370). `Card → fieldset → kontrol` = 3 lapis border. | Kalender adalah blok pertama setelah `PageHeader`. Hapus Card + fieldset; kontrol simulasi yang tersisa menjadi satu bar ringkas tanpa bingkai di atas kalender, menyatu sebagai satu unit demo. |
| 2 | major | `page.tsx:272–293` | **D2.7/D3.4 Readout debug & teks engineer di atas demo.** Baris `Demo state — view: month · date: … · locale: …`, 3 paragraf hint (`aria-busy`, `onRetry`, "demo handler outside the component"), dan `Selected slot: none yet · …` tampil sebelum pengguna menyentuh kalender. | Hapus readout `Demo state`. Umpan balik interaksi (slot/event terpilih, drop, action) pindah ke strip status `role="status"` di bawah kalender. Penjelasan hint pindah ke `Drop it in` sebagai kontrak prop. |
| 3 | major | `page.tsx:152,184,219,323,395` | **D2.2/D2.3 Hierarki datar.** Tidak ada heading section yang sah: legend fieldset `text-xs font-semibold` dan judul docs `h2 text-sm font-semibold` (di dalam Card) berbobot sama; demo, kontrol, dan docs tak terpartisi. | Section docs memakai `SectionHeading` (`h2`); label kontrol turun menjadi label biasa (`text-sm font-medium`), bukan heading. Judul kartu kecil yang sudah diputuskan (CR-041/CR-052) tidak dibuka lagi — yang diubah adalah partisi di level halaman. |
| 4 | major | `page.tsx:153–179` vs `event-calendar.tsx:1290–1342` | **D6.2 View switcher & navigasi periode ganda.** Panel halaman memuat tombol prev/`Demo Today`/next + `SegmentedControl` view; toolbar `EventCalendar` memuat prev/`Today`/next + label periode + `SegmentedControl` view yang sama. Dua pengatur untuk state yang sama. | Hapus seluruh kontrol view/periode dari halaman. Toolbar `EventCalendar` adalah satu-satunya pengatur view dan periode; state `view`/`date` halaman tetap controlled lewat `onViewChange`/`onDateChange`. |
| 5 | major | `page.tsx:186–233` | **D2.5 Pilihan simulasi berupa tombol aksi.** Working hours, locale, dan slot interval dirender sebagai `Button` `default` (fill `primary` = warna aksi) vs `outline` tanpa `aria-pressed`/semantik pilihan — tampak sebagai aksi, bukan state terpilih. | Ketiga prop ini pindah ke `Drop it in` (Keputusan 1), sehingga deretan tombol ini hilang dari demo. Kontrol demo yang tersisa memakai pola pilot RTE/Image Cropper: `DemoControl` berlabel + `SegmentedControl` — `Mode: [Editable \| Read only]` dan `State: [Ready \| Loading \| Error]` (loading/error saling meniadakan, jadi satu pilihan, bukan dua `Switch` terpisah). (Legend pill di toolbar komponen adalah temuan komponen, di luar scope — lihat Konteks.) |
| 6 | major | `packages/ui/src/components/data-display/event-calendar.tsx:404,531,553,603,639,674,820,866,916,952,980,1422` | **D3.1 Teks kalender di bawah `text-xs`.** Angka tanggal, judul event, label jam memakai `text-[9px]/[10px]/[11px]` (12 titik) — di bawah skala minimum `visual-language.md`. | **Di luar scope CR ini.** Dicatat sebagai input CR komponen `EventCalendar` terpisah (Keputusan 2), bersama legend kategori pill (temuan komponen pendamping temuan #5). CR halaman tidak menyentuh `packages/ui`. |
| 7 | minor | `page.tsx:327,346–389,399–406` | **D1.5 Teks docs selebar kontainer.** Bullet `Pattern notes`/`Accessibility notes` ±150 karakter/baris; tabel mapping 6 baris full-width di dalam Card. | Docs terbuka memakai `max-w-prose` untuk prosa; tabel mapping kontrol dilipat menjadi kontrak prop di `Drop it in`. |
| 8 | minor | `page.tsx:140,148,298` | **D1.3/D5 Ritme tak menyatu.** Root `space-y-10` → section `space-y-3` → Card docs; panel kontrol dan kalender terbaca sebagai dua kotak tak berhubungan. | Satu ritme root; bar kontrol + kalender + strip status membentuk satu unit demo (tanpa Card pemisah). Perilaku mobile di dalam grid kalender (potongan kolom, wrap toolbar komponen) adalah wilayah komponen — di luar scope, dicatat bersama temuan #6. |

## Perubahan yang Diusulkan

Hanya di `apps/showcase/src/app/(docs)/patterns/calendar/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/calendar/page.tsx` (dirombak sesuai struktur di bawah)
- `apps/showcase/src/app/(docs)/patterns/calendar/page.test.tsx` (baru: render kalender tanpa panel kontrol/view ganda, strip status sebelum & sesudah interaksi, DemoControl `State` Loading/Error mengubah demo, Reset demo memulihkan event yang terhapus)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario
  Calendar & Event Scheduling
  See a schedule in month, week, day, or agenda view. Open an event
  for detail, and drag it to a new time when editing is on.
  (identifier "(M-006)" keluar dari copy tampil; satu kalimat seperti
  pilot Rich Text Editor / Image Cropper)
─────────────────────────────────────────────────────────────────────────────

<section aria-label="Interactive demo" className="space-y-4">
  Mode:  [ Editable | Read only ]     State: [ Ready | Loading | Error ]
         (DemoControl berlabel + SegmentedControl, pola pilot RTE/IC;
          flex flex-wrap gap-x-6 gap-y-4, tanpa Card/fieldset/border)

┌─ EventCalendar (satu-satunya permukaan demo) ─────────────────────────────┐
│ [‹] [Today] [›]  November 2026        [legend]  [Month|Week|Day|Agenda]   │
│  grid bulan/minggu/hari/agenda …                                          │
│  (toolbar komponen = satu-satunya pengatur view & periode)                │
└───────────────────────────────────────────────────────────────────────────┘
  footer demo (flex flex-wrap justify-between, pola footer RTE):
  role="status" text-sm: No selection yet — select a slot or an event.
                         [ ⟳ Reset demo ]  (ghost, kanan)
  (setelah interaksi: Selected slot … · Keynote · Moved … · Deleted …)
</section>

Same events, four jobs                    ← SectionHeading h2 + deskripsi
  "Switch the view in the calendar toolbar — each view answers a
  different question." Grid spesimen gap-px rounded-xl border
  grid-cols-2 lg:grid-cols-4 (pola spesimen RTE/IC), tiap tile:
  header `view="month"` (mono) + nama, visual mini aria-hidden,
  keterangan satu baris:
  Month — multi-day events run as one bar per day
  Week  — overlapping events split into columns
  Day   — the working day, hour by hour (working-hours shade)
  Agenda — everything in order, as a list

Try to break it                           ← SectionHeading h2, grid
  md:grid-cols-3 border-t highlight (pola RTE/IC), 3 kasus:
  Loading   → State ke Loading: skeleton per view, navigasi mati
  Load error → State ke Error: alert + Retry memulihkan demo
  No events → Agenda ke periode kosong: empty status dari komponen

Keyboard & screen readers                 ← SectionHeading h2 +
  deskripsi "Focus a slot or an event in the calendar, then use
  these keys." Grid lg:grid-cols-5 (pola RTE/IC): dl shortcut
  berbingkai (Kbd Enter/Space, Esc) lg:col-span-2 + dl catatan aria
  lg:col-span-3 (grid/gridcell, tombol event bernama, radiogroup
  toolbar, live region periode, kategori tak hanya dari warna,
  reduced motion)

Drop it in                                ← SectionHeading h2, grid
  lg:grid-cols-5 (pola RTE/IC): kontrak dl border-l highlight
  lg:col-span-2 — controlled currentDate/view, events,
  onSelectSlot/onSelectEvent, editable/onEventDrop/onAction,
  loading/error/onRetry, dan prop yang dipindah dari panel:
  workingHours, slotIntervalMinutes, locale, weekStartsOn —
  + CodeBlock filename="CalendarDemo.tsx" lg:col-span-3 (resep
  EventCalendar; nilai bawaan demo: workingHours 08:00–18:00,
  interval 30, locale enUS)
```

### Detail perilaku

1. **Demo-first, satu unit, ritme pilot** — Section demo memakai pola persis pilot RTE/Image Cropper: `<section aria-label="Interactive demo" className="space-y-4">`, bar kontrol `flex flex-wrap gap-x-6 gap-y-4` di atas demo, footer readout + `Reset demo` di bawahnya, semua di dalam ritme root `space-y-10`. Tidak ada Card, fieldset berborder, atau readout debug di atas kalender. `DemoControl` lokal halaman disalin dari pola pilot (label `text-sm font-medium text-muted-foreground` + `SegmentedControl` `max-w-full overflow-x-auto`), bukan import antar-halaman.
2. **Kontrol demo = Mode + State (segmented), bukan Switch** — `Mode: [Editable | Read only]` memetakan prop `editable`; `State: [Ready | Loading | Error]` memetakan `loading`/`error` yang saling meniadakan (persis `State` di RTE: `Idle | Loading | Load error`). Memilih `Error` menampilkan alert komponen; `onRetry` komponen mengembalikan `State` ke `Ready` dan memulihkan `DEMO_EVENTS`. Tiga `Switch` + hint `aria-describedby` lama dihapus; makna hint hidup di `Drop it in`.
3. **Satu pengatur view/periode** — Kontrol prev/today/next dan `SegmentedControl` view versi halaman dihapus; yang bekerja hanya toolbar `EventCalendar`. State `view`/`date` tetap dikendalikan halaman lewat prop agar `Reset demo` bisa mengembalikan periode demo (21 Nov 2026, view `month`).
4. **Prop jarang dipakai keluar dari demo** — Working hours, slot interval, dan locale tidak lagi punya kontrol halaman; demo berjalan pada nilai tetap (`08:00–18:00`, `30` min, `enUS`, `weekStartsOn 1`) dan ketiganya didokumentasikan sebagai prop di `Drop it in` + ditunjukkan di resep `CodeBlock`. Handler/state `workingHours`/`slotInterval`/`locale` di halaman dihapus, diganti konstanta.
5. **Footer demo menggantikan readout debug** — Satu baris footer `flex flex-wrap items-center justify-between gap-2` (pola footer RTE): `role="status"` (`aria-live="polite"`, `text-sm`) di kiri menampilkan interaksi terakhir yang benar-benar terjadi (slot terpilih, event terpilih, hasil drop, hasil edit/delete); sebelum interaksi pertama teks tenang `No selection yet — select a slot or an event in the calendar.` Tombol ghost `Reset demo` (`RotateCcw`, `size="sm"`) di kanan. Baris `Demo state — …` dan 3 paragraf hint engineer dihapus dari demo.
6. **Reset demo** — Memulihkan `DEMO_EVENTS` (event yang terhapus lewat detail kembali), tanggal/view demo, `Mode Editable`, `State Ready`, dan status kembali ke teks awal. Ini menutup lubang lama: event yang di-delete dari demo tak punya jalan pulang selain reload.
7. **Docs terbuka berspesimen, bukan Card generik** — Mengikuti pilot, section pertama di bawah demo adalah spesimen khas halaman ini (`Same events, four jobs`, grid 4 view), bukan daftar bullet `What to try`. Lalu `Try to break it` (3 kasus yang bisa dicoba langsung lewat DemoControl/toolbar), `Keyboard & screen readers` (deskripsi fokus + grid shortcut/aria pola pilot), dan `Drop it in` (kontrak `border-l highlight` + `CodeBlock`). Tabel mapping kontrol→respon dilipat ke kontrak prop; ikon inline pada bullet dan `(M-006)` dihapus; perilaku popover/sheet detail event dijelaskan sebagai teks.
8. **Test halaman baru** — `page.test.tsx` mengunci perilaku CR: kalender ter-render tanpa kontrol view/periode versi halaman (hanya satu `SegmentedControl` view — milik komponen), tak ada teks readout `Demo state`, DemoControl `State` Loading/Error mengubah demo, strip status berubah setelah interaksi, dan `Reset demo` memulihkan event yang terhapus.

## Tasks (jalur small-fix)

- [x] Rombak `apps/showcase/src/app/(docs)/patterns/calendar/page.tsx` (demo-first satu unit pola pilot: section `Interactive demo` `space-y-4`, DemoControl `Mode`/`State` segmented tanpa Card/fieldset, toolbar komponen sebagai satu-satunya pengatur view/periode, working hours/interval/locale menjadi konstanta + dokumentasi prop, footer `role="status"` + `Reset demo`, docs terbuka berspesimen `Same events, four jobs` + `SectionHeading` & `CodeBlock`, `(M-006)` dan readout debug dihapus).
- [x] Tambah `apps/showcase/src/app/(docs)/patterns/calendar/page.test.tsx` (satu view switcher, tanpa readout debug, DemoControl `State` Loading/Error, strip status setelah interaksi, Reset demo memulihkan event terhapus).
- [x] Verifikasi: `pnpm typecheck`, `pnpm lint`, `NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run src/app/\(docs\)/patterns/calendar/page.test.tsx`, `pnpm -C apps/showcase exec vitest run src/test/visual-language-guard.test.ts`.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | Working hours, slot interval, dan locale pindah dari panel demo ke `Drop it in` (ditetapkan user 2026-12-12) | Efeknya tak terlihat pada view Month bawaan; audit menilai ketiganya prop jarang dipakai yang menggemukkan panel. Demo fokus ke kalender + state yang efeknya langsung terlihat (editable, loading, error); prop tetap terdokumentasi dan bisa disalin dari resep. |
| 2 | CR ini halaman saja; teks `text-[9/10/11px]` dan legend pill di `EventCalendar` menjadi CR komponen terpisah (ditetapkan user 2026-12-12) | Diskusi 2026-11-26 memisahkan CR komponen dari CR halaman. Mengubah ukuran teks grid menyentuh 12 titik di `packages/ui` dan berdampak ke semua konsumen komponen — perlu audit + test komponen sendiri, bukan penumpang CR halaman. |
| 3 | Kontrol view/periode halaman dihapus, bukan dipindah | Toolbar `EventCalendar` sudah lengkap dan teruji (`SegmentedControl`, navigasi, live region periode). Mempertahankan versi halaman berarti dua pengatur untuk satu state (temuan #4). |
| 4 | `Reset demo` ditambah di strip status | Delete event dari detail adalah aksi destruktif tanpa jalan pulang di demo lama. Reset adalah pola footer demo yang sudah dipakai halaman Patterns lain (CR-100/101) dan membuat strip status punya satu aksi yang sah — bukan trigger demo kedua. |
| 5 | Pola halaman menyamai pilot RTE (CR-096) & Image Cropper (CR-097): `DemoControl` segmented lokal, footer readout+reset, spesimen khas halaman, `Try to break it`, grid keyboard/aria, `Drop it in` 5 kolom (ditambah saat polesan draf atas permintaan user 2026-12-12) | Konsistensi yang diseragamkan adalah ritme dan kerangka demo/docs, bukan isi: spesimen Calendar khas (`Same events, four jobs`), bukan meniru spesimen mengetik/bingkai crop. `Switch` untuk Loading/Error diganti satu `DemoControl State` karena keduanya saling meniadakan — sama seperti `State` di RTE. |
| 6 | Review fix 2026-12-12: baris Agenda `EventCalendar` ditambah `w-full` (`packages/ui/src/components/data-display/event-calendar.tsx`) + assertion test komponen | Ditemukan saat review user ("tab agenda jomplang"): tombol baris agenda hanya selebar konten (±218px di panel 1072px) karena `<button>` tidak melebar otomatis mengikuti induk — skeleton agenda-nya justru `w-full`. Satu-satunya pengecualian scope halaman-saja di CR ini, disetujui user saat review; teks <12px & legend pill tetap untuk CR komponen terpisah. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA.
- [x] Perilaku Radix/a11y tidak rusak (toolbar komponen, `role="status"`, fokus detail event tidak berubah).
- [x] API `cva` dan export `@ds/ui` tidak berubah.
- [x] State loading, empty, dan error relevan tersedia (DemoControl `State`/`Mode` + perilaku komponen).
- [x] Showcase/docs diperbarui (`SectionHeading`, `CodeBlock`, `SegmentedControl` milik komponen).
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-103-patterns-calendar-page`
Commit: `feat: uplift halaman patterns calendar [CR-103]`

- [x] CR disetujui user.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` diperbarui bila relevan.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.
