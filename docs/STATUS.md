# Status

## Milestone

Design System Foundation v1 — token, komponen inti, showcase, dan workflow kontribusi.

## Posisi Saat Ini

- **Branch kerja: `pattern-polish`** — CR-093 sudah di-merge (`42436a4`); CR-096–104 sudah `done` dan di-merge ke `pattern-polish` (CR-100–CR-104 di-merge 2026-12-12). `visual-polish` tetap integrasi visual sebelumnya; worktree `arah-*` prunable.
- PRD 001–006, 010 (legacy), 011 `shipped` dan diarsipkan. PRD 012–019 dan spec ringkas RM-02/03/10 `approved`. Seluruh story `done` kecuali 013-01, 013-02, 013-03.
- CR-017–093 dan CR-096–104 `done` (kecuali CR-081); riwayat merge/push per CR ada di `docs/STATUS-LOG.md` (rekonsiliasi CR sebelum 054: `docs/reviews/cr-before-054-status-reconciliation.md`).
- CR `approved` yang belum selesai: CR-081 (seri Import Wizard); CR-094 dan CR-095 menjadi payung seri Patterns (eksekusi lewat CR per halaman).
- Config OpenCode (CR-089–CR-092, `done` 2026-11-26): `nim-coder` dipakai hanya untuk `explore` (pin `general` dilepas karena uji 2–3× lebih lambat dari model sesi), proteksi DCP `docs/stories/**` dan `docs/cr/**` terverifikasi 2026-11-26, `max_bytes` 24576, `compaction.buffer` 25%, `snapshots` aktif; `visual-language.md` auto-loaded.

## Next

CR-093 done user 2026-11-26 (copy runtime Patterns English di 11 route + 15 komponen shared `@ds/ui` tanpa perubahan API; typecheck/lint/build hijau, test 749/750 dengan 1 smoke RTE flaky pre-existing). Seri Patterns (setelah audit visual 37 route, 2026-11-26): satu CR per halaman, dimulai dari halaman pilot. CR-094 (komposisi) dan CR-095 (visual) adalah payung. CR-096 (Rich Text Editor), CR-097 (Image Cropper), CR-098 (Settings) `done` 2026-11-27. CR-099 (Dashboard) `done` 2026-12-12 dan di-merge ke `pattern-polish` (menutup Gelombang 1 pilot); CR-100 (Permission Matrix) dan CR-101 (Product Tour) `done` dan di-merge 2026-12-12; CR-102 membuka dukungan baris tree modul → aksi di komponen `PermissionMatrix`. CR-103 (Calendar) `done` dan di-merge ke `pattern-polish` 2026-12-12 (termasuk review fix baris Agenda `EventCalendar` melebar penuh); CR-104 (Org Chart Studio) `done` dan di-merge ke `pattern-polish` 2026-12-12; CR-105 (Flow Editor) dan CR-107 (bugfix halaman Flow Editor: kedip overlay saat drag + multi-drag node) `done` 2026-12-13 dan di-merge ke `pattern-polish`; CR-106 (komponen `FlowEditor`) diimplementasikan 2026-12-13 di branch `cr-106-flow-editor-component` dan menunggu review/done; Gelombang 2 berikutnya `org-chart`. Input CR komponen: `StatCard` (ikon `primary` dekoratif & binding polaritas `trend`), `SectionNumber` (`text-[11px]`/`text-highlight`), `SegmentedControlItem` (`pointer-coarse:min-w-11`), `EmptyState` (`<h3>`/touch target), `InputOTP` (`aria-describedby`), `ImageCropper` (rasio/resize keyboard/typo reset), `FlowEditor` (`text-micro` 10px, minimap, palette, fit-view, prop snap, deselect saat tambah node = CR-106 diimplementasikan 2026-12-13, menunggu review). Titik masuk tiap sesi CR halaman: `docs/discussions/2026-11-26-patterns-ui-per-page.md` (kesepakatan, antrean halaman, rubrik). Aset audit tersimpan di `~/Projects/monorepo-bootstrap-audit/`.

1. CR-081 — hanya atas instruksi user, satu CR per sesi. Supersession bahasa Import Wizard (CR-079) sudah diterapkan.
2. Story 013-01, 013-02, 013-03 (Diff viewer). 013-01 membuka S-005.36 (`in-design`); S-005.30/S-005.31 `implemented`; S-005.41 tetap `in-design` sampai PRD 018 diimplementasi.
3. Verifikasi yang tertunda: cek browser (keyboard, light/dark, positioning, kontras numerik) untuk CR-013, CR-070, CR-077, CR-083–088.

Catatan: jangan membuka ulang temuan yang sudah ditangani — eyebrow `PageHeader` (CR-046), Directional Motion (CR-048), deviasi h1/weight (CR-051), guard heading docs (CR-052), teks kecil (CR-055). Batas CSS consumer/overflow non-Banner tercatat di CR-056. Audit CR-054 bukan sertifikasi exhaustive (`docs/reviews/cr-054-final-audit.md`).

## Known Issues

- Suite UI: tanpa flag `NODE_OPTIONS=--no-experimental-webstorage`, 4 smoke FlowEditor gagal (`localStorage.getItem is not a function`; lihat STATUS-LOG CR-072/073). `rte-link-save` flaky baseline pada run penuh; smoke RTE 006-05 AC-01 juga intermiten (termasuk terisolasi), `file-upload` retry sekali gagal. Typecheck workspace hijau sejak CR-075.
- Pembaca layar bersuara native belum diuji.
- Graphify per-machine; graph tidak di-commit.
- `apps/web` dan `apps/api` masih tipis; integration test belum aktif.
- `--font-*`/art direction bersarang punya jebakan serupa dengan scope tema (diperbaiki untuk `--color-*` di CR-033); di luar scope.
- `next build` showcase menimpa `.next` dev server (tanpa `distDir`); saat dev server aktif, build dari salinan sementara.
- Agent `explore` memakai `nim-coder` lewat proxy lokal `localhost:4101` (dijalankan manual dari `~/Documents/proxy`); bila proxy mati, `explore` gagal — fallback: telusuri sendiri dengan grep (`AGENTS.md` Session Protocol #4).

## Aturan Update

- Maksimal ~10 baris; detail masuk `docs/STATUS-LOG.md`.
- Update setelah story/CR selesai atau keputusan arah berubah.
- Jangan menyalin isi BACKLOG ke sini; cukup ringkasan posisi dan next.
