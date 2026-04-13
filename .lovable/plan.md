

# Tambah Konten Teks (Copyable) pada Bonus Member

## Gambaran
Selain link dan kode diskon, admin bisa menambahkan multiple teks/prompt yang bisa di-copy oleh member. Contoh: prompt spesial, instruksi khusus, template pesan, dll.

## Pendekatan
Buat tabel baru `bonus_text_contents` yang bisa di-attach ke bonus global (`member_bonuses`) maupun bonus bundle item (`bonus_bundle_items`). Satu bonus bisa punya banyak teks.

## Steps

### 1. Database Migration
```sql
CREATE TABLE public.bonus_text_contents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bonus_type text NOT NULL,           -- 'global' atau 'bundle_item'
  bonus_id uuid NOT NULL,             -- ID dari member_bonuses atau bonus_bundle_items
  title text NOT NULL,                -- Judul teks (misal "Prompt ChatGPT")
  content text NOT NULL,              -- Isi teks yang bisa di-copy
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bonus_text_contents ENABLE ROW LEVEL SECURITY;

-- Admin bisa CRUD
CREATE POLICY "Admin full access" ON public.bonus_text_contents
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()));

-- Member bisa baca
CREATE POLICY "Members can read" ON public.bonus_text_contents
  FOR SELECT TO authenticated
  USING (true);
```

### 2. Hook `useBonusTextContents`
- CRUD operations: `create`, `update`, `delete`
- Query by `bonus_type` + `bonus_id`

### 3. Admin UI — Bonus Global (`AdminBonusGlobal.tsx`)
- Di dialog edit bonus, tambah section "Teks Bonus" di bawah field yang ada
- List teks yang sudah ada + tombol tambah/edit/hapus
- Form inline: input title + textarea content

### 4. Admin UI — Bundle Items (`AdminBonusBundles.tsx`)
- Sama: di dialog edit item, tambah section "Teks Bonus"
- CRUD teks per item

### 5. Member UI (`MemberBonus.tsx`)
- Di kartu bonus (global & bundle), tampilkan teks-teks bonus jika ada
- Tiap teks: judul + tombol "Copy" yang menyalin content ke clipboard
- Collapsible/accordion jika teks panjang

## File yang diubah/dibuat
- Migration SQL baru
- `src/hooks/useBonusTextContents.ts` (baru)
- `src/components/admin/bonus/AdminBonusGlobal.tsx` — tambah section teks di dialog
- `src/components/admin/bonus/AdminBonusBundles.tsx` — tambah section teks di dialog edit item
- `src/pages/MemberBonus.tsx` — render teks bonus + tombol copy

