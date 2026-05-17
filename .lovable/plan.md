## Tujuan
Membangun sistem auto-generate prompt 3×/hari (pagi, siang, sore) di halaman Bank Prompt menggunakan **Gemini API langsung (BYOK)** dengan rotasi multi-key × multi-model untuk menghindari rate limit. Hasil prompt langsung tersimpan ke tabel `prompts` yang sudah ada dan tampil publik di `/bank-prompt`.

Karena kredit harian terbatas (5/hari), pengerjaan dibagi **5 tahap** — kita kerjakan 1 tahap per hari.

---

## Arsitektur Singkat

```text
[pg_cron 3x/hari]
      ↓
[Edge Function: auto-generate-prompt]
      ↓ ambil
  ├─ Gemini API Keys aktif (rotasi)
  ├─ Topic Pool (guru / kreator / digital product)
  └─ Time slot (pagi/siang/sore)
      ↓ panggil Gemini dengan fallback Key×Model
      ↓
[INSERT ke tabel prompts] → tampil di /bank-prompt (publik)
```

---

## Pembagian Tahap (per hari)

### **Tahap 1 — Database & Admin CRUD Gemini API Keys** (hari ini)
- Migration: tabel `gemini_api_keys` (label, api_key, is_active, last_used_at, last_error, order_index)
- Migration: tabel `auto_prompt_topics` (segment: `guru`|`content_creator`|`digital_product_creator`, topic, time_slot nullable, is_active)
- Migration: tabel `auto_prompt_logs` (run_at, time_slot, segment, used_key_label, used_model, status, error, prompt_id)
- RLS: admin-only untuk semua tabel di atas
- Hook `useGeminiApiKeys` + page `AdminGeminiApiKeys.tsx` (CRUD penuh)
- Tambah menu di `AdminSidebar` → grup "Otomatisasi"
- Route `/admin/gemini-api-keys` di `App.tsx`

### **Tahap 2 — Admin CRUD Topic Pool + Settings**
- Hook `useAutoPromptTopics` + page `AdminAutoPromptTopics.tsx`
- Seed default ±30 topik (10 guru, 10 kreator, 10 digital product)
- Settings sederhana: aktif/nonaktif fitur, kategori target default per segment, status default (`published`/`draft`)
- Tab "Log Eksekusi" yang baca dari `auto_prompt_logs`

### **Tahap 3 — Edge Function `auto-generate-prompt` (logic inti)**
- Implementasi `callGeminiWithFallback` dari file referensi (Key × Model nested rotation)
- MODEL_CHAIN: `gemini-2.5-flash` → `gemini-3.1-flash-lite` → `gemini-2.5-flash-lite` → `gemini-3-flash`
- Sticky state disimpan di tabel `gemini_api_keys` (last_used_key_idx, last_used_model_idx, last_used_date)
- Meta-prompt builder: minta Gemini hasilkan struktur JSON `{title, content, description, tags[], sections[]}` sesuai schema tabel `prompts`
- Pilih topik random dari segment yang sesuai time_slot, insert hasil ke `prompts` (status=published, kategori sesuai segment), tulis ke `auto_prompt_logs`
- Bisa dipanggil manual dari admin (tombol "Run Now") untuk test

### **Tahap 4 — Scheduler (pg_cron) + Manual Trigger**
- Enable `pg_cron` + `pg_net` extension
- Schedule 3 cron jobs (UTC): pagi (02:00 = 09:00 WIB), siang (05:00 = 12:00 WIB), sore (09:00 = 16:00 WIB)
- Setiap job HTTP POST ke edge function dengan body `{time_slot: 'pagi'|'siang'|'sore'}`
- Tombol "Generate Sekarang" di admin (test tanpa nunggu cron)

### **Tahap 5 — Polish & Monitoring**
- Badge "✨ AI Generated" di kartu prompt yang di-generate otomatis (kolom `is_auto_generated` di `prompts`)
- Dashboard mini di admin: total auto-generated, success rate, key usage chart, error terakhir
- Notifikasi error (toast di admin) jika semua key×model gagal
- Dokumentasi cara dapat Gemini API Key gratis di halaman admin

---

## Detail Teknis Tahap 1 (yang dikerjakan hari ini)

**Schema `gemini_api_keys`:**
```sql
- id, label (text), api_key (text, encrypted secara konvensional via RLS admin-only)
- is_active (bool), order_index (int)
- last_used_at, last_error, last_used_model
- sticky_key_idx, sticky_model_idx, sticky_date (untuk fallback state global)
- created_at, updated_at
```

**RLS:** hanya admin yang bisa SELECT/INSERT/UPDATE/DELETE. Public/member TIDAK boleh baca.

**UI Admin (`AdminGeminiApiKeys.tsx`):**
- Card list vertikal (mobile-first, sesuai memory)
- Form dialog: label, API key (input password), is_active toggle, order
- Mask API key di list (`AIza****1234`)
- Tombol "Test Key" → ping Gemini `gemini-2.5-flash` 1× untuk validasi
- Status badge: aktif / error terakhir
- Link bantuan: "Cara dapat Gemini API Key gratis" → aistudio.google.com/apikey

---

## Catatan

- API Key Gemini disimpan di tabel DB (bukan secrets) karena perlu multiple & CRUD-able. RLS admin-only sudah cukup aman; service role di edge function yang membacanya saat eksekusi.
- Tidak menggunakan Lovable AI Gateway karena user explicit minta pakai Gemini API key sendiri (BYOK) untuk hemat kredit Lovable.
- Cron 3×/hari di-set di Tahap 4 supaya logic-nya stabil dulu.

**Hari ini selesai Tahap 1 saja.** Setuju lanjut?
