

# Plan: Tambah Field "Link Beli / Dapatkan Akses" pada Apps

## Konsep
Setiap app punya 2 link:
- **URL Preview** (field `url` yang sudah ada): untuk coba/lihat aplikasi
- **URL Akses/Beli** (field baru `access_url`): untuk beli atau dapatkan akses aplikasi

## Perubahan

### 1. Database Migration
```sql
ALTER TABLE free_apps ADD COLUMN access_url text NULL;
```

### 2. `src/hooks/useFreeApps.ts`
Tambah `access_url: string | null` pada interface `FreeApp`.

### 3. `src/pages/AdminFreeApps.tsx`
- Tambah field `access_url` pada form schema (opsional, URL valid)
- Tambah input "Link Beli / Dapatkan Akses" di dialog form
- Tampilkan `access_url` di list item jika ada
- Include `access_url` pada create & update mutation

### 4. `src/pages/FreeApps.tsx`
- Card tidak lagi jadi satu `<a>` besar, ubah jadi `<div>`
- Tampilkan 2 tombol di bagian bawah card:
  - **"Preview"** → link ke `url`
  - **"Dapatkan Akses"** → link ke `access_url` (hanya tampil jika ada)

## Files

| File | Perubahan |
|---|---|
| Migration | `ALTER TABLE free_apps ADD COLUMN access_url text NULL` |
| `src/hooks/useFreeApps.ts` | Tambah `access_url` di interface |
| `src/pages/AdminFreeApps.tsx` | Tambah input access_url di form + schema + mutations |
| `src/pages/FreeApps.tsx` | Ubah card layout, tampilkan 2 tombol (Preview + Dapatkan Akses) |

