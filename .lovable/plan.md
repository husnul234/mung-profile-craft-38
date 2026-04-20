

# Upgrade Sesi Privat: Konsolidasi Menu, Kalender, UX Member, Sidebar

## 1. Konsolidasi Menu Admin Sesi Privat (3 → 1)
Gabungkan **Sesi Privat - Program / Jadwal / Siswa** menjadi **satu menu "Sesi Privat"** dengan 3 tab di dalam satu halaman.

- Hapus 3 entry menu di `AdminSidebar.tsx` → ganti 1 entry "Sesi Privat" → `/admin/private-classes`
- Halaman baru `AdminPrivateClasses.tsx` (refactor) berisi `<Tabs>`:
  - Tab **Jadwal** (default — yang paling sering dipakai) → kalender
  - Tab **Program** → CRUD program
  - Tab **Siswa** → enrollment manager
- Hapus route `/admin/private-class-schedule` dan `/admin/private-class-students` dari `App.tsx`, redirect ke `/admin/private-classes`

## 2. Upgrade Schedule ke UI Kalender
Ganti list view di tab **Jadwal** dengan kalender bulanan visual.

- Library: **`react-day-picker`** (sudah terpasang via shadcn `Calendar`) — render mode `multiple` dengan custom `DayContent` untuk dot indicator per status
- Layout:
  - **Kiri**: Calendar grid bulanan. Tiap tanggal punya dot warna: hijau (available), biru (booked), abu (completed), merah (cancelled). Klik tanggal → highlight
  - **Kanan**: Panel "Slot tanggal X" — list slot di hari yg dipilih + tombol "+ Tambah Slot di tanggal ini"
- Mobile: stack vertikal (kalender atas, panel bawah)
- Tombol global "+ Tambah Slot" tetap ada di header
- Reuse dialog form yang sudah ada

## 3. Perbaiki UX Member (`MemberPrivateClass.tsx`)
Masalah saat ini: tab membingungkan, "Belum ada slot kosong" muncul tanpa konteks, tidak jelas alur booking.

Redesign:
- **Header**: judul + ringkasan ("Anda terdaftar di N program, total sisa M sesi")
- **Section 1 — "Sesi Saya Mendatang"** (paling penting, di atas):
  - Card per sesi booked/upcoming: tanggal & jam besar, nama program, tombol **"Join Google Meet"** (primary, disabled jika link belum ada), link materi, badge status
  - Empty state: "Belum ada sesi terjadwal. Pilih slot di bawah untuk booking."
- **Section 2 — "Booking Slot Baru"**:
  - Mini-kalender dengan dot pada tanggal yg ada slot available
  - Klik tanggal → list slot kosong tanggal itu → tombol "Book sesi ini" (jika punya sisa sesi)
  - Filter program (chip)
  - Empty state jelas: "Guru belum membuka slot. Cek lagi nanti."
- **Section 3 — Riwayat** (collapsible, di bawah): sesi yang `completed`
- Hapus struktur Tabs yang membingungkan, pakai sections vertikal

## 4. Pindah Nav Member ke Sidebar (Desktop)
Saat ini `MemberLayout` pakai top-nav horizontal (Member Area / Affiliate / Bonus / Sesi Privat) yang sempit di desktop.

- Refactor `MemberLayout.tsx` pakai shadcn `Sidebar` (`SidebarProvider`, `Sidebar`, `SidebarTrigger`)
- **Desktop (md+)**: sidebar kiri permanen `collapsible="icon"`, header tipis dengan SidebarTrigger + nama user + logout
- **Mobile (<md)**: sidebar offcanvas, trigger di header (tetap bisa diakses); top-nav lama dihapus
- Nav items pindah ke `SidebarMenu` dengan `NavLink` + active state highlight
- Group sidebar: "Menu Utama" (Member Area, Sesi Privat), "Promosi" (Affiliate, Bonus)

## File yang Diubah
- `src/components/admin/AdminSidebar.tsx` — gabung 3 menu jadi 1
- `src/App.tsx` — hapus 2 route lama, redirect
- `src/pages/AdminPrivateClasses.tsx` — refactor jadi tabbed page (Jadwal/Program/Siswa)
- `src/pages/AdminPrivateClassSchedule.tsx` — convert ke calendar view (atau jadi komponen `<ScheduleCalendar />` dipakai di tab)
- Hapus/arsipkan `AdminPrivateClassStudents.tsx` (logic pindah ke tab)
- `src/pages/MemberPrivateClass.tsx` — redesign sections-based
- `src/components/member/MemberLayout.tsx` — refactor ke shadcn Sidebar

## Catatan Teknis
- Calendar pakai `Calendar` dari `@/components/ui/calendar` (sudah ada) dengan `modifiers` untuk warna per status
- Sidebar member pakai `defaultOpen` true di desktop, false di mobile
- Active route detection pakai `useLocation`

