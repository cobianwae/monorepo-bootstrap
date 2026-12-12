# CR-099 — Patterns: halaman Dashboard

**Status:** approved (ditetapkan user 2026-12-12)
**Sumber:** audit visual Patterns 2026-11-26 (screenshot 37 route) + `notes-pilot.md` + verifikasi kode 2026-12-12 + pilot CR-094
**Ref:** `docs/design/visual-language.md`, CR-094 (payung komposisi), CR-095 (payung visual), CR-093 (copy English), `docs/discussions/2026-11-26-patterns-ui-per-page.md`, `apps/showcase/src/app/(docs)/patterns/dashboard/page.tsx` (S-005.07)

## Konteks

Edit pilot CR-094 pada `apps/showcase/src/app/(docs)/patterns/dashboard/page.tsx` (pemindahan toolbar keluar dari `PageHeader.actions` dan deskripsi task-led) sudah disetujui user pada 2026-11-26 namun belum di-commit di working tree `pattern-polish`. CR ini menyertakan perubahan tersebut sekaligus membereskan temuan data demo, hierarki, depth, aksesibilitas, dan detail craft hasil audit screenshot dan verifikasi kode.

## Temuan

Lokasi: `apps/showcase/src/app/(docs)/patterns/dashboard/page.tsx` (baris mengacu pada kondisi working tree pilot). Bukti visual: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots/patterns_dashboard__*` (light 1440, dark 1440, mobile 390 2 segmen).

| # | Severity | Lokasi | Deskripsi | Rekomendasi |
|---|---|---|---|---|
| 1 | major | `:91–109`, `:262`, `:276`, `:304` | **Kejujuran data demo & D6.4.** Ganti `7D`/`30D`/`90D`/`1Y` hanya mengubah 4 KPI dan badge volume. `chartData`, tabel SR `chartBars`, dan footer `Peak: Friday (89,000 requests)` hardcoded 7 hari dan tidak pernah berubah. Judul menjadi `Weekly Request Volume (1y)` yang kontradiktif dengan `58.2M reqs`. | Satu sumber data per timeframe (`_lib/dashboard-data.ts`) yang menggerakkan KPI, series chart, label sumbu X, judul periode, total volume, Peak, dan `ChartA11yTable`. |
| 2 | major | `:171–192`, `:262`, `:315` | **A11y keyboard & D2.2/D2.5.** Switcher periode memakai `<div role="radiogroup">` dan `<button role="radio">` manual tanpa navigasi panah kiri/kanan (melanggar aturan `SegmentedControl` `@ds/ui`). Halaman melompat dari `h1` (`PageHeader`) langsung ke `h3` (`CardTitle`) tanpa `h2`. | Ganti dengan `SegmentedControl` `@ds/ui`; tambah heading `h2` (`Overview`, `text-xl font-bold font-display`) sebagai kepala area demo sehingga urutan `h1 → h2 → h3` utuh. |
| 3 | major | `:257–308` + `chart.tsx:54` | **D5.1 Kartu ganda.** `<Card>` membungkus `BarChartComponent` yang merender `ChartContainer` dengan `border border-border bg-card rounded-md p-4` lagi — terlihat kotak ber-border di dalam kotak pada light dan dark 1440. | Hapus border, background, dan padding ganda lewat prop `className` pada `BarChartComponent` agar hanya ada satu bingkai kartu. |
| 4 | major | `:225–248`, `:261`, `:268`, `:314`, `:334` | **D4.1/D4.3 Kontras & peran warna.** `SectionNumber` (`01`/`02`, komponen marketing) memakai `text-[11px] text-highlight`; `Badge variant="highlight-outline"` (`4.8M reqs`) memakai `text-xs text-highlight` di atas tint (gagal 4,5:1 di light mode). Empat kotak ikon `StatCard` memakai `bg-primary/10 text-primary` (dekoratif), dan ikon feed ke-3 memakai `text-primary`. | Hapus `SectionNumber`; tampilkan total volume sebagai tipografi `tabular-nums` (`text-foreground`) bukan badge highlight; lepas prop `icon` pada `StatCard`; pakai token status semantik pada ikon feed. |
| 5 | major | `:154–157`, `:194–202`, `:211–340` | **D6.7 State loading setengah-setengah & a11y status.** Klik Reload hanya menampilkan skeleton di 4 KPI; chart dan feed diam dengan data lama. Tombol Reload tidak `disabled` saat memuat, `animate-spin` tanpa `motion-reduce:animate-none`, `setTimeout` tidak di-cleanup saat unmount, dan status tidak diumumkan. | Sinkronkan skeleton di KPI, chart, dan feed; nonaktifkan tombol saat loading; tambah `motion-reduce:animate-none`; bersihkan timer di cleanup; umumkan status lewat `role="status"`. |
| 6 | major | `:342` | **Tidak ada penjelasan pattern.** Halaman berakhir langsung setelah grid demo tanpa resep maupun catatan aksesibilitas. | Tambah dua section pendek (`SectionHeading`) di bawah demo: resep sinkronisasi metrik/chart (`CodeBlock`) dan `Keyboard & screen readers`. |
| 7 | minor | `:170–208` | **D1.3/D6.2 Toolbar mengambang.** Di 1440px, 2/3 baris kiri kosong dan toolbar mengambang di kanan; di 390px menggantung di kanan. Tinggi radio group (~34px) tidak sejajar dengan tombol `h-8` (32px). | Sejajarkan kepala area demo: `Overview` + keterangan periode/pembaruan di kiri, toolbar kontrol dengan tinggi seragam di kanan (rata kiri saat wrap di mobile). |
| 8 | minor | `:46,60,70,83,85`, `:226` | **D6.1 Label terpotong & semantik delta.** `"Monthly Recurring Revenue"` terpotong menjadi `"Monthly Recurring Re..."` pada 1440px. Delta Latency menampilkan panah naik dengan angka negatif (`↗ -3.1 ms`); Churn menampilkan panah turun dengan angka positif (`↘ +0.1%`). | Label ringkas (`Monthly Revenue`, `Active Subscriptions`, `P99 Latency`, `Net Retention`); tanpa kotak ikon ruang judul bertambah +44px; ganti Churn ke `Net Retention` dan Latency memakai `trend: 'neutral'` agar panah & warna selalu konsisten dengan tanda angka. |
| 9 | minor | `:258`, `:295`, `:303`, `:311–340` | **D1.4/D6.6 Ruang kosong feed & mobile.** Kartu `Live Activity Feed` menyisakan ±200px ruang kosong di bawah 4 item. Di 390px: header chart terjepit badge, footer chart wrap tanpa gap, dan tinggi chart `aspect-[16/9]` terlalu pipih hingga tick YAxis `75` hilang. | Isi 5 event ringkas + filter `All | Alerts | Incidents` (dengan `EmptyState` alami saat kosong) sehingga tinggi kartu seimbang; beri `min-h`/`h-[260px]` `aspect-auto` pada chart dan `flex-wrap gap-2` pada header/footer chart. |
| 10 | minor | `:164`, `:274–292`, `:326` | **D3.3 Penamaan & duplikasi komponen.** `"Executive Metrics & Dashboard"` menggandakan nama; tabel SR ditulis manual bukannya memakai `ChartA11yTable` `@ds/ui`; ikon aktivitas belum `aria-hidden="true"`. | Gunakan judul `Executive Dashboard`; ganti tabel SR manual dengan `ChartA11yTable`; tambah `aria-hidden="true"` pada ikon dekoratif. |

## Perubahan yang Diusulkan

Hanya di `apps/showcase/src/app/(docs)/patterns/dashboard/`. Tidak ada perubahan `packages/ui`, API publik, token, atau dependency.

File:
- `apps/showcase/src/app/(docs)/patterns/dashboard/_lib/dashboard-data.ts` (baru: data metrik, series chart per timeframe, aktivitas, resep kode, dan catatan a11y)
- `apps/showcase/src/app/(docs)/patterns/dashboard/page.tsx` (dirombak — sekaligus menggabungkan edit pilot CR-094 dari working tree)
- `apps/showcase/src/app/(docs)/patterns/dashboard/page.test.tsx` (baru; halaman ini belum punya test)

### Struktur tujuan

```text
PageHeader
  UX Recipe Scenario
  Executive Dashboard
  Track revenue, subscriptions, latency, and retention in one view.
  Switch the timeframe, refresh the metrics, or export a snapshot.
───────────────────────────────────────────────────────────────────────────────

Overview                                     [ 7D | 30D | 90D | 1Y ]  [↻]  [↓ Export]
Last 30 days · Updated just now

┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│ Monthly Revenue  │ │ Active Subs      │ │ P99 Latency      │ │ Net Retention    │
│ $84,230  ↗+18.4% │ │ 2,419   ↗ +8.2%  │ │ 18.4 ms  -3.1 ms │ │ 99.18%  ↘ -0.1%  │
│ vs last month    │ │ vs last month    │ │ faster vs prev.  │ │ vs last month    │
└──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────────────┘

┌──────────────────────────────────────────┐ ┌───────────────────────────────────┐
│ Request Volume                     4.8M  │ │ Recent Activity                   │
│ Weekly gateway calls over the last 30d   │ │ [ All | Alerts | Incidents ]      │
│                                          │ │                                   │
│   ▓▓   ▓▓   ▓▓   ▓▓   ▓▓                 │ │ ✓ Database backup completed  12m  │
│  (satu border kartu; data, label X,      │ │   Snapshot stored to S3 replica.  │
│   total, peak & ChartA11yTable berubah   │ │ ────────────────────────────────  │
│   penuh per timeframe 7D/30D/90D/1Y)     │ │ ▲ High CPU on Node-03        44m  │
│                                          │ │   Exceeded 85% for 5 minutes.     │
│ ──────────────────────────────────────── │ │ … (5 item seimbang tinggi chart;  │
│ Peak: Week 3 (1.42M)    Uptime: 99.98%   │ │    Incidents → EmptyState +       │
└──────────────────────────────────────────┘ │    tombol "Show all activity")    │
                                             └───────────────────────────────────┘

Keep metrics and charts in sync              ← SectionHeading h2 + CodeBlock @ds/ui
                                               + meta screen ID S-005.07

Keyboard & screen readers                    ← SectionHeading h2, catatan ringkas max-w-xl
```

### Header halaman & toolbar demo

- `PageHeader` tetap membawa eyebrow `UX Recipe Scenario` (`eyebrowIcon={Sparkles}`), judul `Executive Dashboard`, dan deskripsi singkat task-led — tanpa `actions` (sesuai pilot CR-094).
- Kepala area demo sejajar kiri–kanan (`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between`):
  - Kiri: `<h2 className="text-xl font-bold font-display text-foreground">Overview</h2>` diikuti baris meta satu kalimat (`text-xs text-muted-foreground`, mis. `Last 30 days · Updated just now`).
  - Kanan: `SegmentedControl` `@ds/ui` (`7D`, `30D`, `90D`, `1Y`, `aria-label="Metric timeframe"`), tombol ikon Refresh (`variant="outline"`, `size="sm"`, `disabled={isLoading}`, `aria-label="Refresh dashboard metrics"`), dan tombol `Export` (`variant="outline"`, `size="sm"`). Tinggi seluruh kontrol seragam (`h-9` atau sejajar tinggi `SegmentedControl`) dan rata kiri saat wrap di mobile.

### Grid KPI (4 `StatCard`)

- Grid `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4` (di `lg` 1024px memakai 2 kolom agar angka dan delta tidak berdesakan; di `xl` 1280px+ 4 kolom lega).
- Menggunakan `StatCard` `@ds/ui` **tanpa prop `icon`** sehingga 4 kotak dekoratif `bg-primary/10` hilang dan ruang teks judul bertambah +44px (tidak ada lagi label terpotong).
- Keempat metrik: `Monthly Revenue`, `Active Subscriptions`, `P99 Latency`, `Net Retention`.
- `P99 Latency` memakai `trend: 'neutral'` (`-3.1 ms`, label `faster vs previous` / `+0.5 ms`, `slower vs previous`); `Net Retention` memakai `trend: 'up'` saat naik (`+0.2%`) dan `trend: 'down'` saat turun (`-0.1%`). Arah panah selalu jujur terhadap tanda angka.

### Grafik Request Volume

- Satu bingkai `<Card className="lg:col-span-2">`; `BarChartComponent` diberi `className="aspect-auto h-[260px] border-0 bg-transparent p-0 rounded-none"` agar tidak ada kartu di dalam kartu dan tinggi chart di mobile tetap nyaman (seluruh tick YAxis terbaca).
- Header kartu memakai `flex flex-wrap items-start justify-between gap-3`: judul `CardTitle` (`h3`, `Request Volume`) + deskripsi periode dinamis di kiri, angka total (`4.8M`, `text-2xl font-bold font-display tabular-nums text-foreground` + label `requests` `text-xs text-muted-foreground`) di kanan — tanpa `SectionNumber` dan tanpa `Badge highlight-outline`.
- Dataset berbeda dan konsisten untuk setiap timeframe:
  - `7d`: 7 batang harian (`Mon`–`Sun`, dalam ribuan, total `1.2M`)
  - `30d`: 4 batang mingguan (`Wk 1`–`Wk 4`, dalam jutaan/ribuan, total `4.8M`)
  - `90d`: 6 batang dua-mingguan (`P1`–`P6`, total `14.6M`)
  - `1y`: 4 batang kuartalan (`Q1`–`Q4`, total `58.2M`)
- Total, Peak (periode tertinggi + nilai berformat pemisah ribuan), dan tabel `ChartA11yTable` `@ds/ui` dihitung langsung dari dataset timeframe aktif.
- Footer kartu diberi `border-t border-border pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground`.

### Recent Activity & empty state

- Kartu kanan (`<Card>`) dengan header `CardTitle` (`Recent Activity`) + deskripsi `Gateway and billing audit events` + `SegmentedControl` kecil (`All`, `Alerts`, `Incidents`, `aria-label="Filter activity feed"`).
- 5 item aktivitas dipisah garis halus (`divide-y divide-border`), sehingga tinggi kartu seimbang dengan kartu chart di 1440px tanpa ruang kosong besar.
- Semua ikon status memakai warna semantik (`text-success`, `text-warning-text`, `text-info`) dengan `aria-hidden="true"` — tidak ada `text-primary` dekoratif. Timestamp memakai `tabular-nums shrink-0`.
- Filter `Incidents` tidak memiliki insiden aktif pada dataset demo, sehingga menampilkan `EmptyState` `@ds/ui` (`className="border-0 bg-transparent px-4 py-10"`, tanpa ikon `primary`, `secondaryActionLabel="Show all activity"`) sebagai demonstrasi empty state + pemulihan yang alami di dalam bahasa dashboard.

### State loading & pengumuman

- Klik tombol Refresh mengaktifkan `isLoading` selama 600ms (timer disimpan di `useRef` dan dibersihkan saat unmount).
- Saat `isLoading`:
  - 4 KPI menampilkan skeleton `StatCard` (matching tinggi).
  - Area chart menampilkan blok skeleton batang + footer skeleton (header tetap terlihat).
  - Daftar aktivitas menampilkan 5 baris skeleton (header & filter tetap terlihat).
  - Tombol Refresh `disabled`, ikon memakai `motion-reduce:animate-none`.
- Live region `role="status"` (`sr-only`) mengumumkan perubahan timeframe, status memuat, pembaruan selesai, dan jumlah aktivitas saat filter berubah.
- Export tetap menampilkan `toast` bervarian `success` yang mencantumkan periode aktif (mis. `Last 30 days`).

### Di bawah demo

1. **Keep metrics and charts in sync** (`SectionHeading` h2 + `CodeBlock` `@ds/ui`): potongan kode ringkas pola sumber data tunggal per timeframe, skeleton sinkron, dan `ChartA11yTable`, diikuti baris meta `text-xs text-muted-foreground` (`Screen ID: S-005.07 · Components: StatCard, SegmentedControl, BarChartComponent, ChartA11yTable, EmptyState`).
2. **Keyboard & screen readers** (`SectionHeading` h2, `max-w-xl`): 4 butir singkat tentang navigasi panah pada `SegmentedControl`, alternatif data chart via `ChartA11yTable`, pengumuman `role="status"` saat refresh/filter, dan `prefers-reduced-motion`.

### Perubahan perilaku demo (perlu persetujuan eksplisit)

1. Menyertakan edit pilot CR-094 di working tree (pemindahan toolbar keluar dari `PageHeader`, deskripsi task-led) dan menyederhanakan judul menjadi `Executive Dashboard`.
2. Dataset chart, label sumbu X, deskripsi periode, total, Peak, dan `ChartA11yTable` berubah dinamis mengikuti timeframe (`7D`/`30D`/`90D`/`1Y`).
3. Metrik ke-4 diubah dari `Churn Rate` menjadi `Net Retention` (sehingga arah panah dan warna delta konsisten dengan tanda angka); `P99 Latency` memakai `trend: 'neutral'`.
4. Menambahkan filter `All | Alerts | Incidents` pada `Recent Activity` (5 item; `Incidents` menampilkan `EmptyState` + tombol `Show all activity`).
5. Reload menyinkronkan skeleton pada KPI, chart, dan activity feed sekaligus, menonaktifkan tombol saat loading, dan mengumumkan status lewat `role="status"`.
6. Menambahkan dua section dokumentasi singkat di bawah demo (`Keep metrics and charts in sync` dan `Keyboard & screen readers`).

### Di luar scope & input CR komponen

- `StatCard` (`packages/ui/src/components/data-display/stat-card.tsx:64,79-89`): kotak ikon memakai `bg-primary/10 text-primary` (dekoratif) dan `trend` tidak memisahkan arah panah dari polaritas baik/buruk → dicatat sebagai input CR komponen.
- `SectionNumber` (`packages/ui/src/components/marketing/section-number.tsx:19-22`): memakai `text-[11px]`/`text-[10px]` dan `text-highlight` kecil di atas tint → input CR komponen.
- `ChartContainer` (`packages/ui/src/components/data-display/chart.tsx:54`) dan `EmptyState` (`packages/ui/src/components/feedback/empty-state.tsx:63`): border bawaan dan ikon `bg-primary/10` ditangani secara lokal di halaman tanpa mengubah `@ds/ui`. Tambahan input CR komponen dari audit: `EmptyState` selalu merender judul `<h3>` dan memakai tombol `size="sm"` tanpa `pointer-coarse:min-h-11`; `SegmentedControlItem` belum memiliki `pointer-coarse:min-w-11` untuk label pendek; `ChartContainer` belum mendukung `aria-hidden` bawaan saat dipasangkan dengan `ChartA11yTable`.
- Simulasi error jaringan/API tidak ditambahkan agar tidak menumpuk kontrol simulasi di luar aplikasi.

## Tasks (jalur small-fix)

- [x] Buat `apps/showcase/src/app/(docs)/patterns/dashboard/_lib/dashboard-data.ts` berisi data terpadu per timeframe (`7d`/`30d`/`90d`/`1y`), 5 item aktivitas, resep kode, dan catatan a11y.
- [x] Rombak `apps/showcase/src/app/(docs)/patterns/dashboard/page.tsx`: header `Executive Dashboard`, bar `Overview` + `SegmentedControl` + Reload + Export, 4 `StatCard` tanpa ikon dekoratif, kartu chart satu border + `ChartA11yTable` + tinggi responsif, kartu `Recent Activity` dengan filter `SegmentedControl` + `EmptyState`, skeleton sinkron + `role="status"`, dan 2 section docs di bawah demo.
- [x] Tulis `apps/showcase/src/app/(docs)/patterns/dashboard/page.test.tsx`: pergantian timeframe memperbarui KPI + total + Peak + `ChartA11yTable`; urutan heading `h1 → h2 → h3`; filter `Alerts`/`Incidents` + pemulihan dari `EmptyState`; loading skeleton sinkron + tombol `disabled` + pengumuman status; Export memicu toast.
- [x] Preview before/after light 1440, dark 1440, dan mobile 390, baca screenshot sebagai image untuk memastikan tidak ada label terpotong, kartu ganda, ruang kosong berlebih, atau masalah mobile/dark.
- [x] Cek keyboard di browser: Tab dan tombol panah pada `SegmentedControl` (timeframe & filter feed), Refresh, Export, dan tombol pemulihan `EmptyState`.
- [x] Verifikasi targeted (`NODE_OPTIONS=--no-experimental-webstorage pnpm -C apps/showcase exec vitest run patterns/dashboard visual-language-guard`, eslint), lalu `pnpm typecheck`, `pnpm lint`, `pnpm test`, serta `next build` showcase.

## Keputusan

| # | Keputusan | Alasan |
|---|---|---|
| 1 | `Overview` memakai `h2` `text-xl font-bold font-display` manual, bukan `SectionHeading` (24px). | Judul UI demo, bukan section docs; menyambung hierarki `h1 → h2 → h3` tanpa bersaing dengan h1 (konsisten dengan CR-098 Keputusan #5). |
| 2 | Lepas prop `icon` pada `StatCard` dan hapus `SectionNumber`. | Menghilangkan dekorasi `primary` dan `text-[11px] text-highlight`, memberi +44px ruang judul sehingga tidak terpotong di 1440px, dan menjaga fokus pada angka/tren. |
| 3 | Ganti `Churn Rate` → `Net Retention` dan `Latency` memakai `trend: 'neutral'`. | `StatCard` `@ds/ui` mengikat `up` = panah naik hijau dan `down` = panah turun merah; tanpa mengubah API `@ds/ui`, ini satu-satunya cara agar panah, warna, dan tanda angka selalu jujur. |
| 4 | Filter `All / Alerts / Incidents` di dalam kartu feed sebagai titik masuk `EmptyState`. | Memenuhi prinsip state pattern tanpa menambah panel "Simulate states" di luar konteks aplikasi dashboard. |
| 5 | Tidak mengubah `packages/ui`. | Satu CR satu halaman; seluruh temuan komponen dicatat sebagai input CR komponen terpisah. |

## Design System Checks

- [x] Tidak ada hex/RGB hardcode; memakai token semantik.
- [x] Kontras light dan dark lolos WCAG AA (tidak ada `text-highlight` kecil atau `text-[Npx]`).
- [x] Perilaku Radix/a11y tidak rusak; `SegmentedControl` mendukung panah, `ChartA11yTable` sinkron, `role="status"` aktif, `motion-reduce` dihormati.
- [x] API `cva` dan export `@ds/ui` tetap konsisten (tidak ada perubahan).
- [x] State loading (sinkron) dan empty state (dengan aksi pemulihan) tersedia.
- [x] Mobile 390px tanpa scroll horizontal, tanpa label terpotong, dan chart terbaca jelas.
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass.

## Eksekusi

Branch: `cr-099-patterns-dashboard-page` (dari `pattern-polish`)
Commit: `fix: uplift patterns dashboard page [CR-099]`

- [x] CR disetujui user (termasuk 6 perubahan perilaku demo) — 2026-12-12.
- [x] Branch dibuat.
- [x] Perubahan diimplementasikan.
- [x] Verifikasi dijalankan.
- [x] CR di-tick dan status di `docs/BACKLOG.md` diperbarui.
- [x] `docs/STATUS.md` dan `docs/discussions/2026-11-26-patterns-ui-per-page.md` diperbarui.
- [x] `docs/STATUS-LOG.md` di-append (`YYYY-MM-DD — ringkasan — referensi`) dan `node scripts/check-status-log.mjs` hijau.

## Hasil implementasi (2026-12-12)

Penyesuaian dari preview visual dan audit kualitas (`ui-ux-auditor`), seluruhnya di `apps/showcase/src/app/(docs)/patterns/dashboard/`:

- Nilai revenue KPI diformat ringkas (`$21.5K`, `$84.2K`, `$248.9K`, `$982.4K`) dan label menjadi `Net Revenue` agar keempat kartu KPI tetap satu baris seragam di 1440px untuk seluruh timeframe termasuk `1Y`.
- Dataset 30D memakai 6 rentang 5 harian (`Days 1–5`…`Days 26–30`) dan 1Y memakai 12 batang bulanan (`Jan`–`Dec`) agar proporsi visual chart merata dan tidak terlalu renggang.
- Hasil audit `ui-ux-auditor` (0 blocker, 2 major, 5 minor — seluruhnya diperbaiki):
  - Memulihkan fokus keyboard ke tombol Refresh setelah loading 600ms selesai (`refreshButtonRef` + `restoreRefreshFocusRef`) dan menambahkan `aria-busy={isLoading}` pada section Overview.
  - Menambahkan `pointer-coarse:min-w-11` pada item `SegmentedControl` (timeframe & filter aktivitas) untuk memenuhi target sentuh 44×44px pada label pendek (`7D`, `1Y`, `All`), serta `h-full` pada tombol timeframe agar pill aktif mengisi penuh track `h-9`.
  - Membungkus `BarChartComponent` dalam `<div aria-hidden="true">` agar pembaca layar membaca `ChartA11yTable` tanpa duplikasi teks SVG; catatan keyboard di `DASHBOARD_A11Y_NOTES` diselaraskan dengan roving tabindex Radix (`Arrow` memindah fokus, `Space`/`Enter` mengaktifkan).
  - Menonaktifkan filter aktivitas selama `isLoading`, menyamakan tinggi skeleton KPI dengan `StatCard`, dan menambahkan `aria-hidden="true"` pada skeleton footer chart.

Verifikasi:

- Test halaman 6/6 (`page.test.tsx`); guard `visual-language-guard.test.ts` 5/5; `eslint` folder dashboard 0 error/warning.
- Suite penuh: `pnpm typecheck` 7/7 proyek hijau; `pnpm lint` 0 error (4 warning pre-existing di `packages/ui/src/components/overlay/lightbox.test.tsx`); `NODE_OPTIONS=--no-experimental-webstorage pnpm test` hijau (`packages/tokens` 10/10, `packages/ui` 750/750, `apps/showcase` 174/174 — 29 file); `pnpm -C apps/showcase build` hijau 76/76 route (`/patterns/dashboard` 9.07 kB).
- Browser (Chrome headless, produksi `next start` port 4005): light/dark 1440×900 dan mobile 390×844 tanpa scroll horizontal (`overflowX = 0`), tanpa label terpotong, satu border kartu chart, batang chart tampil penuh di light/dark/mobile, keyboard `ArrowRight`/`Space`/`Enter` pada `SegmentedControl` & `EmptyState` serta pemulihan fokus Refresh setelah loading terverifikasi.
- Belum diuji: pembaca layar bersuara native dan perangkat sentuh nyata.
- Screenshot after: `~/Projects/monorepo-bootstrap-audit/patterns/audit/shots-cr099-after/`.
