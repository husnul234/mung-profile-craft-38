// Auto-generate prompt & AI skill edge function — Gemini BYOK with multi-key × multi-model rotation & 3-step quality pipeline
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { EXEMPLAR_KONSULTATIF, EXEMPLAR_FILE } from './exemplars.ts';

const PROMPT_MODEL_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-latest',
];

const SKILL_MODEL_CHAIN = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-3.8-flash',
];

type Segment = 'guru' | 'content_creator' | 'digital_product_creator';
type TimeSlot = 'pagi' | 'siang' | 'sore';

const SEGMENT_LABEL: Record<Segment, string> = {
  guru: 'guru / pendidik',
  content_creator: 'content creator',
  digital_product_creator: 'digital product creator',
};

// Map segment → prompt_categories.id (for prompts)
const SEGMENT_PROMPT_CATEGORY_ID: Record<Segment, string> = {
  guru: '9a4ee3b4-9117-411d-8ea1-2a19ac4f94e8',                 // MPI
  content_creator: 'a7680de0-b876-4feb-bdfc-b51beac63db6',      // Copywriting
  digital_product_creator: '224a6b48-e66b-411d-ad59-271c659ba99f', // Marketing
};

// Default fallback category IDs for AI skills
const SEGMENT_SKILL_CATEGORY_ID: Record<Segment, string> = {
  guru: '1eb02d2e-da9d-4b19-a97b-8136f26b6aa8',                 // Perangkat Ajar
  content_creator: 'ba5d5ea5-e28e-4775-ab82-11b2d48884c1',      // Ide & Naskah Konten
  digital_product_creator: 'f701d490-e380-4e7f-8675-13bc8a4d7578', // Marketing & Lead Magnet
};

const SEGMENT_DEFAULT_SKILL_SLUG: Record<Segment, string> = {
  guru: 'perangkat-ajar',
  content_creator: 'ide-naskah-konten',
  digital_product_creator: 'marketing-lead-magnet',
};

function buildMetaPrompt(segment: Segment, topic: string, slot: TimeSlot): string {
  return `Kamu adalah pakar prompt engineering Bahasa Indonesia. Buat 1 prompt SIAP PAKAI berkualitas tinggi untuk ${SEGMENT_LABEL[segment]} dengan topik: "${topic}".

ATURAN PENTING UNTUK JUDUL:
- DILARANG menyebut "slot", "pagi", "siang", "sore", atau waktu apapun di dalam "title" maupun "description".
- Judul harus tentang isi/manfaat prompt saja, bukan kapan dipublikasikan.

Output WAJIB JSON valid (tanpa markdown fence), schema:
{
  "title": "judul singkat menarik (maks 80 char) — TANPA kata pagi/siang/sore/slot",
  "description": "1-2 kalimat manfaat prompt ini bagi user — TANPA menyebut waktu",
  "content": "isi prompt utama yang siap di-copy paste ke ChatGPT/Gemini, gunakan placeholder [DALAM KURUNG SIKU] untuk variabel yang harus diisi user. Minimal 400 karakter, terstruktur, jelas role/task/format/constraint.",
  "tags": ["3-5 tag pendek lowercase relevan — TANPA kata pagi/siang/sore"],
  "sections": [
    { "label": "Cara Pakai", "text": "instruksi singkat 2-4 langkah pemakaian" },
    { "label": "Contoh Output", "text": "contoh singkat hasil yang diharapkan" }
  ]
}

Bahasa: Indonesia. Hindari basa-basi. Hanya JSON. (Konteks internal untuk variasi: slot=${slot})`;
}

// Hapus kata "slot", "pagi/siang/sore", dan trailing parens "(Slot Pagi)" / "(Sore)" dari judul/teks
function sanitizeTitle(s: string): string {
  if (!s) return s;
  let out = s;
  out = out.replace(/[\s\-–—]*\((?:[^)]*\b(?:slot|pagi|siang|sore)\b[^)]*)\)\s*$/gi, '');
  out = out.replace(/[\s\-–—]+(?:slot\s+)?(?:pagi|siang|sore)\s*$/gi, '');
  out = out.replace(/\bslot\s+(?:pagi|siang|sore)\b/gi, '');
  out = out.replace(/\((?:pagi|siang|sore)\)\s*$/gi, '');
  out = out.replace(/^(?:Pembangkit|Katalis|Maestro|Konseptor|Generator|Asisten)\s+/i, '');
  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => String(t).toLowerCase())
    .filter((t) => !/^(slot\s+)?(pagi|siang|sore)$/i.test(t) && !/\bslot\b/i.test(t));
}

function parseJsonLoose(s: string): any {
  let t = s.trim();
  if (t.startsWith('```')) t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const first = t.indexOf('{');
  const last = t.lastIndexOf('}');
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  return JSON.parse(t);
}

async function callGeminiResilient(
  keys: any[],
  models: string[],
  prompt: string,
  asJson = true,
  startIndex = { keyIdx: 0, modelIdx: 0 }
): Promise<{ ok: boolean; text?: string; error?: string; status?: number; usedKey?: any; usedModel?: string; attempts: any[] }> {
  const attempts: any[] = [];

  for (let i = 0; i < keys.length; i++) {
    const keyIdx = (startIndex.keyIdx + i) % keys.length;
    const key = keys[keyIdx];

    for (let j = 0; j < models.length; j++) {
      const modelIdx = (startIndex.modelIdx + j) % models.length;
      const model = models[modelIdx];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key.api_key}`;

      const genCfg: any = { temperature: 0.7, maxOutputTokens: 8192 };
      if (asJson) genCfg.responseMimeType = 'application/json';

      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: genCfg,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          const text = data.candidates[0].content.parts.map((p: any) => p.text).join('');
          attempts.push({ key: key.label, model, ok: true });
          return { ok: true, text, usedKey: key, usedModel: model, attempts };
        }

        const errMsg = data?.error?.message || `HTTP ${res.status}`;
        attempts.push({ key: key.label, model, ok: false, status: res.status, error: errMsg.slice(0, 200) });

        const isKeyAuthError = res.status === 401 || res.status === 403 || (res.status === 400 && /API_?KEY/i.test(errMsg));
        if (isKeyAuthError) break; // Lanjut ke key berikutnya
      } catch (err: any) {
        attempts.push({ key: key.label, model, ok: false, error: err.message?.slice(0, 200) });
      }
      await new Promise(r => setTimeout(r, 400));
    }
  }

  return { ok: false, error: 'All key×model combinations failed', attempts };
}

// Cek otomatis kualitas Markdown AI Skill
function runAutomatedChecks(skill_md: string) {
  const checks: { name: string; passed: boolean; detail: string }[] = [];
  const addCheck = (name: string, passed: boolean, detail: string) => checks.push({ name, passed, detail });

  // 1. Frontmatter
  const fmMatch = skill_md.match(/^---\s*([\s\S]*?)\s*---/);
  if (!fmMatch) {
    addCheck('frontmatter_exists', false, 'Tidak ada blok frontmatter YAML');
    return { passed: false, checks, name: '', description: '', title: '' };
  }
  const fmText = fmMatch[1];
  const topLevelKeyLines = fmText.split('\n').filter(l => /^[a-zA-Z0-9_-]+\s*:/.test(l));
  const keys = topLevelKeyLines.map(l => l.split(':')[0].trim());

  const uniqueKeys = [...new Set(keys)];
  const onlyNameAndDesc = uniqueKeys.length === 2 && uniqueKeys.includes('name') && uniqueKeys.includes('description');
  addCheck('frontmatter_only_name_and_description', onlyNameAndDesc, `Key frontmatter: ${uniqueKeys.join(', ')}`);

  // name format
  const nameMatch = fmText.match(/name:\s*([a-z0-9-]+)/i);
  const nameVal = nameMatch ? nameMatch[1].trim() : '';
  const isSlug = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(nameVal);
  addCheck('name_is_lowercase_slug', isSlug, `name: "${nameVal}"`);

  // description length & structure
  let descVal = '';
  const descMatch = fmText.match(/description:\s*(?:>-\s*|\|\s*)?([\s\S]*?)(?=\n[a-z0-9_-]+:|$)/i);
  if (descMatch) {
    descVal = descMatch[1].replace(/\n\s+/g, ' ').trim();
  }
  addCheck('description_min_200_chars', descVal.length >= 200, `Panjang: ${descVal.length} karakter`);
  addCheck('description_starts_with_use', /^Gunakan skill ini/i.test(descVal), `Awal deskripsi: "${descVal.slice(0, 30)}..."`);

  // Minimal 3 trigger phrases in description
  const triggerMatches = (descVal.match(/"([^"]+)"/g) || []).length;
  const triggerWordsCount = (descVal.match(/menyebut|kata|pemicu|atau/gi) || []).length;
  const has3Triggers = triggerMatches >= 3 || (descVal.includes('Pakai juga') && triggerWordsCount >= 3);
  addCheck('description_min_3_triggers', has3Triggers, `Jumlah frasa pemicu kutip: ${triggerMatches}`);

  // Body content analysis
  const body = skill_md.replace(/^---\s*[\s\S]*?\s*---/, '').trim();

  // Heading emojis
  const headingsWithEmoji = body.split('\n')
    .filter(l => /^#+\s+/.test(l))
    .filter(l => /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}]/u.test(l));
  addCheck('no_heading_emojis', headingsWithEmoji.length === 0, headingsWithEmoji.length ? `Ditemukan: ${headingsWithEmoji.join('; ')}` : 'Bebas emoji di heading');

  // No "Cara Pakai"
  const hasCaraPakai = /##\s*Cara Pakai/i.test(body);
  addCheck('no_cara_pakai', !hasCaraPakai, hasCaraPakai ? 'Ditemukan heading Cara Pakai' : 'Bebas heading Cara Pakai');

  // No AI platform names
  const aiMentions = body.match(/\b(claude|chatgpt|gemini|customgpt)\b/gi) || [];
  addCheck('no_ai_platform_mentions', aiMentions.length === 0, aiMentions.length ? `Disebut: ${aiMentions.join(', ')}` : 'Bersih dari nama platform AI');

  // No forbidden title words
  const forbiddenWords = ['pembangkit', 'katalis', 'maestro', 'konseptor', 'generator', 'asisten'];
  const firstH1 = (body.match(/^#\s+(.+)$/m) || [])[1] || '';
  const forbiddenFound = forbiddenWords.filter(w => new RegExp(`\\b${w}\\b`, 'i').test(firstH1) || new RegExp(`\\b${w}\\b`, 'i').test(nameVal));
  addCheck('no_forbidden_title_words', forbiddenFound.length === 0, forbiddenFound.length ? `Kata terlarang: ${forbiddenFound.join(', ')}` : 'Bebas kata judul terlarang');

  // Checklist 5-8 items
  const checklistSection = body.match(/##\s*Cek sebelum menjawab[\s\S]*?(?=\n##|$)/i);
  let checkItemsCount = 0;
  if (checklistSection) {
    checkItemsCount = (checklistSection[0].match(/-\s*\[\s*\]/g) || []).length;
  }
  addCheck('checklist_5_to_8_items', checkItemsCount >= 5 && checkItemsCount <= 8, `Jumlah checklist: ${checkItemsCount}`);

  // Example section
  const hasExample = /##\s*Contoh/i.test(body) && /Masukan/i.test(body) && /Keluaran/i.test(body);
  addCheck('has_example_input_output', hasExample, hasExample ? 'Bagian contoh masukan & keluaran lengkap ada' : 'Kurang lengkap');

  const allPassed = checks.every(c => c.passed);
  return { passed: allPassed, checks, name: nameVal, description: descVal, title: firstH1 };
}

// 1. Brief
async function runBrief(keys: any[], models: string[], segment: Segment, topic: string, targetCategorySlug: string, startIndex: { keyIdx: number; modelIdx: number }) {
  const prompt = `Kamu adalah analis instruksional AI terkemuka.
Analisis topik AI Skill berikut untuk audiens Indonesia:
- Segmen: ${segment}
- Topik: "${topic}"
- Kategori Slug: ${targetCategorySlug}

Tugasmu: susun BRIEF teknis dalam format JSON murni (tanpa code fence markdown, tanpa basa-basi).

Schema JSON:
{
  "skill_type": "konsultatif" ATAU "menghasilkan-file",
  "real_problem": "Masalah nyata dan spesifik yang dihadapi audiens target di Indonesia...",
  "deliverable": "Hasil akhir konkret yang akan diterima pengguna dari skill ini...",
  "intake_questions": [
    "Pertanyaan intake 1 (maks 4 pertanyaan total)...",
    "Pertanyaan intake 2..."
  ],
  "decisions": [
    { "condition": "Kondisi audiens/kebutuhan A", "approach": "Pendekatan/Format yang dipilih", "reason": "Alasan strategis" },
    { "condition": "Kondisi audiens/kebutuhan B", "approach": "Pendekatan/Format yang dipilih", "reason": "Alasan strategis" }
  ],
  "required_assets": [
    "Aset konkret yang harus disertakan dalam respons...",
    "Contoh isi nyata/kalimat kontekstual..."
  ],
  "constraints": [
    "Larangan atau batas lingkup negatif yang tegas..."
  ]
}

Aturan:
- skill_type: pilih "menghasilkan-file" jika luaran utamanya berupa file utuh yang disimpan user (misal kode HTML interaktif, file data), atau "konsultatif" jika luaran berupa teks/dokumen terstruktur (misal panduan, draf naskah, ide, modul).`;

  const res = await callGeminiResilient(keys, models, prompt, true, startIndex);
  if (!res.ok || !res.text) throw new Error(`Brief step failed: ${res.error}`);
  return { brief: parseJsonLoose(res.text), meta: res };
}

// 2. Draft
async function runDraft(keys: any[], models: string[], segment: Segment, topic: string, brief: any, startIndex: { keyIdx: number; modelIdx: number }) {
  const isFile = brief.skill_type === 'menghasilkan-file';
  const exemplar = isFile ? EXEMPLAR_FILE : EXEMPLAR_KONSULTATIF;

  const prompt = `Kamu adalah perancang AI Skill kelas dunia untuk audiens Indonesia.
Tugasmu: Tulis satu file AI Skill (skill_md) lengkap dan mendalam dalam Bahasa Indonesia.

KONTEKS SKILL:
- Segmen: ${segment}
- Topik: "${topic}"
- Tipe Skill: ${brief.skill_type}
- Masalah Nyata: ${brief.real_problem}
- Deliverable: ${brief.deliverable}

BRIEF PERTANYAAN INTAKE (maks 4 pertanyaan):
${JSON.stringify(brief.intake_questions, null, 2)}

BRIEF LOGIKA KEPUTUSAN:
${JSON.stringify(brief.decisions, null, 2)}

BRIEF ASET & LARANGAN:
- Aset: ${JSON.stringify(brief.required_assets)}
- Larangan: ${JSON.stringify(brief.constraints)}

PATOKAN STRUKTUR & KEDALAMAN (EXEMPLAR):
Pelajari dan tiru anatomi kedalaman exemplar berikut. JANGAN menyalin topik atau isinya, bentuk dan isi wajib disesuaikan dengan topik "${topic}".

--- EXEMPLAR AWAL ---
${exemplar}
--- EXEMPLAR AKHIR ---

ATURAN WAJIB & MUTLAK:
1. FRONTMATTER HANYA DUA FIELD:
---
name: [slug-huruf-kecil-hubung, misal: penyusun-modul-ajar]
description: >-
  Gunakan skill ini setiap kali [kapan dipakai]. Pemicu skill ini adalah saat [minimal 3 frasa pemicu dalam tanda petik]. Hasilnya berupa [deliverable konkret].
---
(DILARANG menambahkan title, tags, category, segment ke frontmatter!)
2. Description WAJIB >= 200 karakter, WAJIB memuat "Gunakan skill ini", dan minimal 3 frasa pemicu.
3. Heading 1 adalah Judul Skill yang natural (TANPA emoji, dan DILARANG memakai kata terlarang: Pembangkit, Katalis, Maestro, Konseptor, Generator, Asisten).
4. DILARANG membuat heading atau teks "Cara Pakai".
5. DILARANG menyebut platform AI komersial apapun (Claude, ChatGPT, Gemini, CustomGPT).
6. DILARANG mengarang fakta (nomor undang-undang/regulasi, tanggal palsu, statistik palsu).
7. Wajib Langkah 1: Kumpulkan konteks (tabel/daftar dengan maks 4 pertanyaan, instruksi jangan tanya ulang & asumsi eksplisit jika kurang data).
8. Wajib Langkah 2: Logika keputusan / pendekatan per situasi (tabel situasi -> format/pendekatan -> alasan).
9. Wajib Langkah 3: Spesifikasi output presisi (struktur blok berurutan, jumlah/panjang pasti).
10. Wajib Langkah 4: Panduan aset konkret & contoh isi nyata sesuai segmen Indonesia.
11. Wajib bagian "## Cek sebelum menjawab" dengan 5-8 butir "- [ ]".
12. Wajib bagian "## Contoh" dengan Masukan pengguna -> Keluaran lengkap.
13. Jika menghasilkan file, instruksikan kode dalam satu blok utuh (\`\`\`html ... \`\`\`) tanpa terpotong.

Keluarkan LANGSUNG dokumen skill_md dimulai dari "---". Tanpa fence pembungkus markdown di luar frontmatter.`;

  const res = await callGeminiResilient(keys, models, prompt, false, startIndex);
  if (!res.ok || !res.text) throw new Error(`Draft step failed: ${res.error}`);
  const text = res.text.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/i, '').trim();
  return { draftMd: text, meta: res };
}

// 3. Critique & Scoring
async function runCritiqueAndRevise(keys: any[], models: string[], skill_md: string, brief: any, startIndex: { keyIdx: number; modelIdx: number }) {
  const prompt = `Kamu adalah Reviewer Kualitas Ketat untuk AI Skill.
Tugasmu: Menilai draf AI Skill berikut terhadap STANDAR KUALITAS 8 KRITERIA (skor 0-2 per kriteria).

DRAF SKILL:
\`\`\`markdown
${skill_md}
\`\`\`

STANDAR KUALITAS 8 KRITERIA:
1. description (Frontmatter): Memuat kapan dipakai ("Gunakan skill ini..."), minimal 3 frasa pemicu eksplisit, dan hasil akhir. Panjang >= 200 char. Frontmatter HANYA name + description.
2. Langkah tanya konteks: Maksimal 4 pertanyaan terstruktur dalam 1 pesan; instruksi tidak tanya ulang & asumsi eksplisit jika data kurang.
3. Logika keputusan eksplisit: Tabel atau aturan jika-maka yang memetakan kondisi pengguna ke pendekatan/format dengan alasan.
4. Spesifikasi output presisi: Struktur blok berurutan, jumlah atau ukuran pasti, batas waktu/panjang bila relevan.
5. Aset konkret relevan segmen: Contoh isi nyata kontekstual Indonesia (bukan label umum).
6. Konsistensi aturan & batasan negatif: Bebas kontradiksi. Tidak mengarang fakta/nomor regulasi/statistik. Tidak menyebut nama platform AI (Claude/ChatGPT/Gemini). Minta kode satu blok utuh bila menghasilkan file.
7. Checklist sebelum menjawab: Tepat 5-8 butir "- [ ]" konkret sebelum memberikan respons.
8. Satu contoh masukan -> keluaran lengkap: Masukan pengguna realistis dan keluaran lengkap yang mendemonstrasikan standar kualitas.

ATURAN PENILAIAN:
- Untuk SETIAP kriteria (k1 sampai k8), berikan skor (0, 1, atau 2), bukti kutipan baris teks asli dari draf ("evidence"), dan catatan ringkas ("note").
- Jika ada kriteria yang bernilai < 2, susun draf revisi lengkap di "revised_skill_md" yang memperbaiki semua kekurangan agar mendapatkan skor 2 di semua kriteria.
- Buat juga metadata pendukung:
  - card_description: 120-160 karakter untuk manusia
  - use_case: kalimat yang diawali "Cocok kalau ..."
  - tags: 3-5 tag relevan
  - skill_category: slug kategori yang sesuai (pilihan: perangkat-ajar, mpi, asesmen-penilaian, ide-naskah-konten, visual-desain, copywriting, marketing-lead-magnet, website-landing-page)

Output WAJIB JSON murni (schema):
{
  "scores": {
    "k1": { "score": 2, "evidence": "...", "note": "..." },
    "k2": { "score": 2, "evidence": "...", "note": "..." },
    "k3": { "score": 2, "evidence": "...", "note": "..." },
    "k4": { "score": 2, "evidence": "...", "note": "..." },
    "k5": { "score": 2, "evidence": "...", "note": "..." },
    "k6": { "score": 2, "evidence": "...", "note": "..." },
    "k7": { "score": 2, "evidence": "...", "note": "..." },
    "k8": { "score": 2, "evidence": "...", "note": "..." }
  },
  "total_score": 16,
  "needs_revision": false,
  "revised_skill_md": null,
  "card_description": "...",
  "use_case": "Cocok kalau ...",
  "tags": ["tag1", "tag2"],
  "skill_category": "slug"
}

Bahasa: Indonesia. JSON murni tanpa markdown fence.`;

  const res = await callGeminiResilient(keys, models, prompt, true, startIndex);
  if (!res.ok || !res.text) throw new Error(`Critique step failed: ${res.error}`);
  return { critique: parseJsonLoose(res.text), meta: res };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // Verifikasi otorisasi (CRON_SECRET, SERVICE_ROLE_KEY, atau Admin User Token) - OWASP A01
  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  const cronSecret = Deno.env.get('CRON_SECRET');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  let isAuthorized = false;
  if (token && ((cronSecret && token === cronSecret) || (serviceKey && token === serviceKey))) {
    isAuthorized = true;
  } else if (token) {
    const { data: { user } } = await supabase.auth.getUser(token);
    if (user) {
      const { data: isAdmin } = await supabase.rpc('is_admin', { user_id: user.id });
      if (isAdmin) isAuthorized = true;
    }
  }

  if (!isAuthorized) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Unauthorized: Akses ditolak. Diperlukan sesi Admin atau CRON_SECRET yang valid.' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body = await req.json().catch(() => ({} as any));
    const slot: TimeSlot = (body.time_slot as TimeSlot) || (() => {
      const h = new Date(Date.now() + 7 * 3600_000).getUTCHours();
      if (h < 11) return 'pagi'; if (h < 14) return 'siang'; return 'sore';
    })();
    const forcedSegment: Segment | undefined = body.segment;

    // Rotasi segmen per hari × slot
    const SEGMENT_CYCLE: Segment[] = ['guru', 'content_creator', 'digital_product_creator'];
    const SLOT_IDX: Record<TimeSlot, number> = { pagi: 0, siang: 1, sore: 2 };
    const wibNow = new Date(Date.now() + 7 * 3600_000);
    const dayOfYear = Math.floor((wibNow.getTime() - Date.UTC(wibNow.getUTCFullYear(), 0, 0)) / 86400000);
    const rotatedSegment: Segment = SEGMENT_CYCLE[(dayOfYear * 3 + SLOT_IDX[slot]) % SEGMENT_CYCLE.length];
    const targetSegment: Segment = forcedSegment || rotatedSegment;

    // Ambil topik aktif
    const { data: allTopics, error: tErr } = await supabase
      .from('auto_prompt_topics').select('*')
      .eq('is_active', true).eq('segment', targetSegment);
    if (tErr) throw tErr;
    let topics = allTopics || [];
    if (!topics.length && !forcedSegment) {
      const { data: anySeg } = await supabase
        .from('auto_prompt_topics').select('*').eq('is_active', true);
      topics = anySeg || [];
    }
    if (!topics.length) throw new Error('No active topics found');

    const pool = topics.filter((t: any) => t.time_slot === slot || t.time_slot === null);
    const candidates = pool.length ? pool : topics;
    candidates.sort((a: any, b: any) => {
      const av = a.last_used_at ? new Date(a.last_used_at).getTime() : 0;
      const bv = b.last_used_at ? new Date(b.last_used_at).getTime() : 0;
      return av - bv;
    });
    const picked = candidates[0];
    const segment: Segment = picked.segment;
    const topic: string = picked.topic;
    const contentType: 'prompt' | 'skill' = (picked.content_type === 'skill') ? 'skill' : 'prompt';

    // Muat API Keys aktif
    const { data: keys, error: kErr } = await supabase
      .from('gemini_api_keys').select('*').eq('is_active', true).order('order_index');
    if (kErr) throw kErr;
    if (!keys?.length) throw new Error('No active Gemini API keys');

    // Sticky rotation
    const today = new Date().toISOString().slice(0, 10);
    const sticky = keys[0];
    const startKeyIdx = (sticky.sticky_date === today && typeof sticky.sticky_key_idx === 'number') ? sticky.sticky_key_idx : 0;
    const startModelIdx = (sticky.sticky_date === today && typeof sticky.sticky_model_idx === 'number') ? sticky.sticky_model_idx : 0;

    let insertedId = '';
    let insertedTitle = '';
    let lastUsedKey = keys[startKeyIdx];
    let lastUsedModel = (contentType === 'skill' ? SKILL_MODEL_CHAIN : PROMPT_MODEL_CHAIN)[0];
    const attempts: any[] = [];

    if (contentType === 'skill') {
      const cleanTopic = topic.replace(/^Prompt\s+/i, '').trim();

      // Load category mappings
      const { data: catRows } = await supabase.from('ai_skill_categories').select('id, slug');
      const categoryMap = new Map<string, string>();
      (catRows || []).forEach((c: any) => categoryMap.set(c.slug, c.id));

      const targetCatSlug = SEGMENT_DEFAULT_SKILL_SLUG[segment] || 'ide-naskah-konten';

      // Langkah a: Brief
      const { brief, meta: metaBrief } = await runBrief(keys, SKILL_MODEL_CHAIN, segment, cleanTopic, targetCatSlug, { keyIdx: startKeyIdx, modelIdx: startModelIdx });
      attempts.push(...metaBrief.attempts);

      // Langkah b: Draft
      const { draftMd, meta: metaDraft } = await runDraft(keys, SKILL_MODEL_CHAIN, segment, cleanTopic, brief, { keyIdx: startKeyIdx, modelIdx: startModelIdx });
      attempts.push(...metaDraft.attempts);

      // Langkah c: Cek Otomatis
      let autoCheck = runAutomatedChecks(draftMd);

      // Langkah d: Kritik & Evaluasi 8 Kriteria
      const { critique, meta: metaCritique } = await runCritiqueAndRevise(keys, SKILL_MODEL_CHAIN, draftMd, brief, { keyIdx: startKeyIdx, modelIdx: startModelIdx });
      attempts.push(...metaCritique.attempts);

      lastUsedKey = metaCritique.usedKey || metaDraft.usedKey || metaBrief.usedKey || keys[startKeyIdx];
      lastUsedModel = metaCritique.usedModel || metaDraft.usedModel || metaBrief.usedModel || SKILL_MODEL_CHAIN[0];

      let finalSkillMd = draftMd;
      if (critique.needs_revision && critique.revised_skill_md) {
        finalSkillMd = critique.revised_skill_md.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/i, '').trim();
        autoCheck = runAutomatedChecks(finalSkillMd);
      }

      // Validasi Standar Kualitas (skor >= 13/16, tanpa skor 0, cek otomatis lolos)
      const scoresObj = critique.scores || {};
      const hasZeroScore = Object.values(scoresObj).some((s: any) => (s?.score ?? 0) === 0);
      const totalScore = typeof critique.total_score === 'number' ? critique.total_score : 0;
      const passedQuality = autoCheck.passed && totalScore >= 13 && !hasZeroScore;

      if (!passedQuality) {
        await supabase.from('auto_prompt_logs').insert({
          time_slot: slot, segment, topic, status: 'rejected_quality_standard', content_type: 'skill',
          used_key_label: lastUsedKey.label, used_model: lastUsedModel,
          error: `Quality gate failed. Score: ${totalScore}/16, zeroScore: ${hasZeroScore}, autoCheck: ${autoCheck.passed}`,
          attempts: { autoCheck: autoCheck.checks, critiqueScores: critique.scores, attempts },
        });

        return new Response(JSON.stringify({
          ok: false,
          error: 'Generated skill did not pass quality threshold (>= 13/16 and automated checks)',
          totalScore,
          autoCheck: autoCheck.checks,
          critiqueScores: critique.scores
        }), {
          status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Format kolom DB
      const cleanTitle = sanitizeTitle(autoCheck.title || cleanTopic).slice(0, 200);
      let cardDesc = (critique.card_description || autoCheck.description || '').trim();
      if (cardDesc.length > 160) {
        cardDesc = cardDesc.slice(0, 157).replace(/\s+\S*$/, '') + '...';
      }

      let useCase = (critique.use_case || '').trim();
      if (!useCase.startsWith('Cocok kalau')) {
        useCase = `Cocok kalau pengguna butuh eksekusi ${cleanTitle.toLowerCase()} secara cepat dan terstruktur.`;
      }

      const chosenSlug = critique.skill_category || targetCatSlug;
      const categoryId = categoryMap.get(chosenSlug) || SEGMENT_SKILL_CATEGORY_ID[segment] || null;

      const topicWords = cleanTopic.toLowerCase().split(/\s+/).filter((w: string) => w.length > 3).slice(0, 3);
      const rawTags = Array.isArray(critique.tags) ? critique.tags : [segment];
      const combinedTags = [...rawTags, segment.replace(/_/g, ' '), ...topicWords];
      const cleanTags = sanitizeTags(combinedTags);

      const { data: skillRow, error: sErr } = await supabase.from('ai_skills').insert({
        title: cleanTitle,
        skill_content: finalSkillMd,
        description: cardDesc,
        use_case: useCase,
        segment,
        skill_category_id: categoryId,
        tags: cleanTags,
        status: 'published',
        is_active: true,
        is_auto_generated: true,
      }).select().single();
      if (sErr) throw sErr;

      insertedId = skillRow.id;
      insertedTitle = skillRow.title;

      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'success', content_type: 'skill',
        used_key_label: lastUsedKey.label, used_model: lastUsedModel,
        skill_id: skillRow.id,
        attempts: { totalScore, briefType: brief.skill_type, attempts },
      });
    } else {
      // Prompt Generation Flow
      const metaPrompt = buildMetaPrompt(segment, topic, slot);
      const res = await callGeminiResilient(keys, PROMPT_MODEL_CHAIN, metaPrompt, true, { keyIdx: startKeyIdx, modelIdx: startModelIdx });
      attempts.push(...res.attempts);
      if (!res.ok || !res.text) {
        await supabase.from('auto_prompt_logs').insert({
          time_slot: slot, segment, topic, status: 'failed', content_type: 'prompt',
          error: res.error || 'All key×model failed', attempts,
        });
        return new Response(JSON.stringify({ ok: false, error: 'All key×model failed', attempts }), {
          status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      lastUsedKey = res.usedKey || keys[startKeyIdx];
      lastUsedModel = res.usedModel || PROMPT_MODEL_CHAIN[0];

      let parsed: any;
      try {
        parsed = parseJsonLoose(res.text);
      } catch (e: any) {
        await supabase.from('auto_prompt_logs').insert({
          time_slot: slot, segment, topic, status: 'parse_error', content_type: 'prompt',
          used_key_label: lastUsedKey.label, used_model: lastUsedModel,
          error: `Parse fail: ${e.message}. Raw: ${res.text.slice(0, 300)}`, attempts,
        });
        return new Response(JSON.stringify({ ok: false, error: 'Parse error', raw: res.text }), {
          status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const cleanTitle = sanitizeTitle(String(parsed.title || topic)).slice(0, 200);
      const cleanDesc = parsed.description ? sanitizeTitle(String(parsed.description)) : null;
      const rawTags = Array.isArray(parsed.tags) ? parsed.tags.map(String).slice(0, 8) : [segment];
      const cleanTags = sanitizeTags(rawTags);

      const { data: inserted, error: insErr } = await supabase.from('prompts').insert({
        title: cleanTitle,
        content: String(parsed.content || ''),
        description: cleanDesc,
        tags: cleanTags.length ? cleanTags : [segment],
        sections: Array.isArray(parsed.sections) ? parsed.sections : null,
        category_id: SEGMENT_PROMPT_CATEGORY_ID[segment] ?? null,
        status: 'published',
        is_active: true,
        is_auto_generated: true,
      }).select().single();
      if (insErr) throw insErr;

      insertedId = inserted.id;
      insertedTitle = inserted.title;

      await supabase.from('prompt_payloads').upsert({
        prompt_id: inserted.id,
        content: String(parsed.content || ''),
        sections: Array.isArray(parsed.sections) ? parsed.sections : null,
      }, { onConflict: 'prompt_id' });

      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'success', content_type: 'prompt',
        used_key_label: lastUsedKey.label, used_model: lastUsedModel,
        prompt_id: inserted.id, attempts,
      });
    }

    // Update sticky + last_used on key
    const modelChain = contentType === 'skill' ? SKILL_MODEL_CHAIN : PROMPT_MODEL_CHAIN;
    const usedKeyIdx = keys.findIndex((k: any) => k.id === lastUsedKey.id);
    const usedModelIdx = modelChain.indexOf(lastUsedModel);

    const nextModelIdx = (Math.max(0, usedModelIdx) + 1) % modelChain.length;
    const nextKeyIdx = nextModelIdx === 0 ? (Math.max(0, usedKeyIdx) + 1) % keys.length : Math.max(0, usedKeyIdx);

    await supabase.from('gemini_api_keys').update({
      last_used_at: new Date().toISOString(),
      last_used_model: lastUsedModel,
      last_error: null,
    }).eq('id', lastUsedKey.id);

    await supabase.from('gemini_api_keys').update({
      sticky_key_idx: nextKeyIdx, sticky_model_idx: nextModelIdx, sticky_date: today,
    }).eq('id', keys[0].id);

    await supabase.from('auto_prompt_topics').update({ last_used_at: new Date().toISOString() }).eq('id', picked.id);

    return new Response(JSON.stringify({ ok: true, id: insertedId, title: insertedTitle, segment, topic, slot, content_type: contentType }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok: false, error: e?.message || 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
