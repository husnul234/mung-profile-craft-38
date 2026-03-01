

# Fix: File Materi Promosi Tidak Bisa Diakses (Bucket Not Found)

## Masalah
- Bucket storage `promo-materials` bersifat **private** (non-public)
- Kode di `usePromoMaterials.ts` menggunakan `getPublicUrl()` yang hanya bekerja untuk bucket public
- Akibatnya semua URL file yang tersimpan di database mengembalikan error 404 "Bucket not found"

## Solusi

Ada 2 opsi. Opsi yang dipilih: **Buat bucket menjadi public** karena materi promosi ini sudah dikontrol aksesnya via tier di level aplikasi, dan file-file ini (banner, modul, dokumen) memang untuk didistribusikan ke member.

### 1. Migration: Ubah bucket `promo-materials` menjadi public

```sql
UPDATE storage.buckets SET public = true WHERE id = 'promo-materials';
```

### 2. Update URL file yang sudah tersimpan di database

File-file yang sudah diupload sebelumnya mungkin sudah tersimpan dengan URL yang benar (format `/storage/v1/object/public/promo-materials/...`), tapi karena bucket private, URL tersebut tidak bisa diakses. Setelah bucket dijadikan public, URL lama akan langsung berfungsi tanpa perubahan data.

### 3. Tambah RLS policy untuk storage (keamanan upload)

Pastikan hanya admin yang bisa upload/delete file di bucket ini:

```sql
CREATE POLICY "Admin can upload promo materials"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Admin can delete promo materials"
ON storage.objects FOR DELETE
USING (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Anyone can read promo materials"
ON storage.objects FOR SELECT
USING (bucket_id = 'promo-materials');
```

## Ringkasan File

| File | Aksi |
|------|------|
| Migration SQL | Ubah bucket jadi public + tambah RLS policies untuk storage |

Tidak ada perubahan kode frontend karena `getPublicUrl()` sudah benar untuk bucket public.
