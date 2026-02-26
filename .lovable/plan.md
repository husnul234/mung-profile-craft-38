

# Tampilkan Email Member & Reset Password via Admin

## Masalah
1. Email member tidak tampil di halaman Admin Members karena email tersimpan di sistem autentikasi (bukan di tabel `member_profiles`)
2. Belum ada fitur reset password member dari dashboard admin

## Solusi

### 1. Edge Function: `admin-manage-members`
Buat satu edge function yang menangani dua operasi:
- **GET**: Mengambil daftar user dari sistem auth (termasuk email) dan menggabungkannya dengan data `member_profiles`
- **POST** (action: `reset-password`): Generate link reset password untuk member tertentu, lalu admin bisa salin dan kirim via WhatsApp

Edge function ini menggunakan service role key untuk mengakses data auth dan hanya bisa diakses oleh admin (validasi `is_admin` di server).

### 2. Update Halaman Admin Members
Perubahan di `AdminMembers.tsx`:
- Tampilkan **email** member di bawah nama (menggunakan data dari edge function)
- Tambah tombol **"Reset Password"** di setiap baris member
- Saat diklik, muncul dialog konfirmasi lalu memanggil edge function
- Hasilnya: link reset password yang bisa disalin admin dan dikirim ke member via WA

### Alur Reset Password
```text
Admin klik "Reset Password"
  -> Konfirmasi dialog
  -> Edge function generate reset link via auth.admin API
  -> Link ditampilkan di dialog dengan tombol "Salin Link"
  -> Admin kirim link ke member via WhatsApp
```

---

## Detail Teknis

### Edge Function `supabase/functions/admin-manage-members/index.ts`

**GET** - Ambil semua user + email:
- Gunakan `supabase.auth.admin.listUsers()` dengan service role
- Join dengan `member_profiles` berdasarkan `user_id`
- Validasi pemanggil adalah admin via `is_admin()`

**POST** - Reset password:
- Body: `{ action: "reset-password", user_id: "..." }`
- Gunakan `supabase.auth.admin.generateLink({ type: 'recovery', email })` untuk generate link
- Return link ke admin
- Validasi pemanggil adalah admin

### Perubahan `src/pages/AdminMembers.tsx`
- Fetch data member dari edge function (bukan langsung dari tabel)
- Tambah kolom email di setiap card member
- Tambah tombol "Reset Password" dengan icon `KeyRound`
- Dialog konfirmasi + tampilan link hasil reset dengan tombol copy

### File yang Diubah/Baru
| Aksi | File |
|------|------|
| Baru | `supabase/functions/admin-manage-members/index.ts` |
| Ubah | `src/pages/AdminMembers.tsx` |

### Tidak ada perubahan database.

