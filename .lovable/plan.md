

# Reset Password: Admin Langsung Set Password Baru

## Perubahan

Mengubah alur reset password dari "generate link" menjadi admin langsung mengetik password baru dan menyimpannya. Seperti di contoh screenshot.

---

## 1. Edge Function (`admin-manage-members/index.ts`)

Ubah handler POST `reset-password`:
- Terima field `new_password` dari body request (bukan hanya `user_id`)
- Validasi password minimal 6 karakter
- Gunakan `adminClient.auth.admin.updateUserById(targetUserId, { password: new_password })` untuk langsung set password baru
- Return success/error response

## 2. Admin UI (`AdminMembers.tsx`)

Ubah dialog reset password:
- Hapus logika generate link dan copy link
- Ganti state dialog: tambah field `newPassword` dan `showPassword`
- Saat admin klik "Reset Password" di list, tampilkan dialog dengan:
  - Teks: "Reset password untuk: **email@member.com**"
  - Input "Password Baru" dengan toggle show/hide password (icon Eye/EyeOff)
  - Helper text: "Password baru harus minimal 6 karakter. Jangan lupa untuk memberitahukan password ini ke pengguna."
  - Tombol "Batal" dan "Reset Password" (merah/destructive)
- Validasi: tombol disabled jika password kurang dari 6 karakter
- Saat submit, kirim `{ action: 'reset-password', user_id, new_password }` ke edge function
- Tampilkan toast sukses/gagal

---

## Detail Teknis

### File yang diubah

| File | Perubahan |
|------|-----------|
| `supabase/functions/admin-manage-members/index.ts` | Ganti `generateLink` dengan `updateUserById({ password })` |
| `src/pages/AdminMembers.tsx` | Ubah dialog dari "copy link" menjadi form input password baru |

### Tidak ada perubahan database.

