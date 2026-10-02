// Auto-generate prompt edge function — Gemini BYOK with multi-key × multi-model rotation
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const MODEL_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-latest',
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

// Map segment → ai_skill_categories.id (for ai_skills)
const SEGMENT_SKILL_CATEGORY_ID: Record<Segment, string> = {
  guru: '1eb02d2e-da9d-4b19-a97b-8136f26b6aa8',                 // Perangkat Ajar
  content_creator: 'ba5d5ea5-e28e-4775-ab82-11b2d48884c1',      // Ide & Naskah Konten
  digital_product_creator: 'f701d490-e380-4e7f-8675-13bc8a4d7578', // Marketing & Lead Magnet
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

function buildSkillMetaPrompt(segment: Segment, topic: string): string {
  return `Kamu adalah ahli dalam merancang instruksi sistem (system prompt) untuk AI. Buat sebuah AI Skill lengkap dalam Bahasa Indonesia dengan topik: "${topic}".

Target pengguna: ${SEGMENT_LABEL[segment]}.

Format output HARUS persis seperti ini (gunakan markdown murni, TANPA fence \`\`\`, dan WAJIB diawali dengan Frontmatter YAML):

---
title: "Judul Skill yang Menarik — TANPA kata pagi/siang/sore/slot"
description: "1-2 kalimat manfaat skill ini bagi user — TANPA menyebut waktu"
tags: ["tag1", "tag2", "tag3"]
category: "Kategori yang sesuai"
segment: "${segment}"
---

Anda adalah [Peran AI yang spesifik dan ahli di bidangnya].

Tugas Anda adalah [Penjelasan tugas utama yang harus dilakukan AI].

## Panduan Respons
1. [Aturan 1]
2. [Aturan 2]
3. [Aturan 3]

## Contoh Penggunaan
Input: [contoh pertanyaan/tugas yang diberikan user]
Output: [gambaran respons AI setelah skill dipasang]

Jangan tambahkan penjelasan, basa-basi, menyebut platform AI tertentu (seperti Claude/CustomGPT), atau code fence di luar format di atas. Output langsung dimulai dari "---".`;
}

function parseSkillMarkdown(md: string): { title: string; description: string; tags: string[]; use_case: string } {
  const text = md.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/i, '').trim();
  
  let title = '';
  let description = '';
  let tags: string[] = [];
  
  const fmMatch = text.match(/^---\s*([\s\S]*?)\s*---/);
  if (fmMatch) {
    const fmText = fmMatch[1];
    const titleMatch = fmText.match(/title:\s*"([^"]+)"/i) || fmText.match(/title:\s*(.+)/i);
    if (titleMatch) title = titleMatch[1].trim();
    
    const descMatch = fmText.match(/description:\s*"([^"]+)"/i) || fmText.match(/description:\s*(.+)/i);
    if (descMatch) description = descMatch[1].trim();
    
    const tagsMatch = fmText.match(/tags:\s*\[(.*?)\]/i);
    if (tagsMatch) {
      tags = tagsMatch[1].split(',').map(t => t.replace(/"/g, '').replace(/'/g, '').trim()).filter(Boolean);
    }
  }

  // Fallback if frontmatter fails
  if (!title) {
    const fallbackTitle = text.match(/^#\s+(.+?)\s*$/m);
    if (fallbackTitle) title = fallbackTitle[1].trim();
  }

  const use_case = description.slice(0, 140).trim();
  return { title, description, tags, use_case };
}

// Hapus kata "slot", "pagi/siang/sore", dan trailing parens "(Slot Pagi)" / "(Sore)" dari judul/teks
function sanitizeTitle(s: string): string {
  if (!s) return s;
  let out = s;
  // Buang trailing "(... pagi/siang/sore ...)" atau "- Slot Pagi" di akhir
  out = out.replace(/[\s\-–—]*\((?:[^)]*\b(?:slot|pagi|siang|sore)\b[^)]*)\)\s*$/gi, '');
  out = out.replace(/[\s\-–—]+(?:slot\s+)?(?:pagi|siang|sore)\s*$/gi, '');
  // Buang "Slot Pagi/Siang/Sore" di mana saja
  out = out.replace(/\bslot\s+(?:pagi|siang|sore)\b/gi, '');
  // Sisa kata "(Pagi)" / "(Siang)" / "(Sore)" tanpa konteks lain di akhir
  out = out.replace(/\((?:pagi|siang|sore)\)\s*$/gi, '');
  return out.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

function sanitizeTags(tags: string[]): string[] {
  return tags
    .map((t) => String(t).toLowerCase())
    .filter((t) => !/^(slot\s+)?(pagi|siang|sore)$/i.test(t) && !/\bslot\b/i.test(t));
}

async function callGemini(apiKey: string, model: string, prompt: string, asJson = true): Promise<{ ok: boolean; text?: string; error?: string; status?: number }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  try {
    const genCfg: any = { temperature: 0.9, maxOutputTokens: 8192 };
    if (asJson) genCfg.responseMimeType = 'application/json';
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: genCfg,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, status: res.status, error: data?.error?.message || `HTTP ${res.status}` };
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') || '';
    if (!text) return { ok: false, status: res.status, error: 'Empty response' };
    return { ok: true, text };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Network error' };
  }
}

function parseJsonLoose(s: string): any {
  let t = s.trim();
  if (t.startsWith('```')) t = t.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  const first = t.indexOf('{');
  const last = t.lastIndexOf('}');
  if (first >= 0 && last > first) t = t.slice(first, last + 1);
  return JSON.parse(t);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  try {
    const body = await req.json().catch(() => ({} as any));
    const slot: TimeSlot = (body.time_slot as TimeSlot) || (() => {
      const h = new Date(Date.now() + 7 * 3600_000).getUTCHours();
      if (h < 11) return 'pagi'; if (h < 14) return 'siang'; return 'sore';
    })();
    const forcedSegment: Segment | undefined = body.segment;

    // Deterministic rotation per day × slot. Cycle 4 segments so each slot
    // gets a different segment daily; full cycle repeats every 4 days.
    const SEGMENT_CYCLE: Segment[] = ['guru', 'content_creator', 'digital_product_creator'];
    const SLOT_IDX: Record<TimeSlot, number> = { pagi: 0, siang: 1, sore: 2 };
    const wibNow = new Date(Date.now() + 7 * 3600_000);
    const dayOfYear = Math.floor((wibNow.getTime() - Date.UTC(wibNow.getUTCFullYear(), 0, 0)) / 86400000);
    const rotatedSegment: Segment = SEGMENT_CYCLE[(dayOfYear * 3 + SLOT_IDX[slot]) % SEGMENT_CYCLE.length];
    const targetSegment: Segment = forcedSegment || rotatedSegment;

    // Pick topic within target segment: prefer matching slot, fallback to any-slot, prefer LRU
    const { data: allTopics, error: tErr } = await supabase
      .from('auto_prompt_topics').select('*')
      .eq('is_active', true).eq('segment', targetSegment);
    if (tErr) throw tErr;
    let topics = allTopics || [];
    // Fallback: if no topics for the rotated segment, use any active topic
    if (!topics.length && !forcedSegment) {
      const { data: anySeg } = await supabase
        .from('auto_prompt_topics').select('*').eq('is_active', true);
      topics = anySeg || [];
    }
    if (!topics.length) throw new Error('No active topics');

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

    // Load active keys
    const { data: keys, error: kErr } = await supabase
      .from('gemini_api_keys').select('*').eq('is_active', true).order('order_index');
    if (kErr) throw kErr;
    if (!keys?.length) throw new Error('No active Gemini API keys');

    // Sticky rotation: start from sticky index if today, else 0
    const today = new Date().toISOString().slice(0, 10);
    const sticky = keys[0];
    const startKeyIdx = (sticky.sticky_date === today && typeof sticky.sticky_key_idx === 'number') ? sticky.sticky_key_idx : 0;
    const startModelIdx = (sticky.sticky_date === today && typeof sticky.sticky_model_idx === 'number') ? sticky.sticky_model_idx : 0;

    const metaPrompt = contentType === 'skill'
      ? buildSkillMetaPrompt(segment, topic)
      : buildMetaPrompt(segment, topic, slot);
    const attempts: any[] = [];
    let success: { keyIdx: number; modelIdx: number; key: any; model: string; text: string } | null = null;

    outer: for (let i = 0; i < keys.length; i++) {
      const keyIdx = (startKeyIdx + i) % keys.length;
      const key = keys[keyIdx];
      for (let j = 0; j < MODEL_CHAIN.length; j++) {
        const modelIdx = (startModelIdx + j) % MODEL_CHAIN.length;
        const model = MODEL_CHAIN[modelIdx];
        const r = await callGemini(key.api_key, model, metaPrompt, contentType !== 'skill');
        attempts.push({ key: key.label, model, ok: r.ok, error: r.error?.slice(0, 200), status: r.status });
        if (r.ok) {
          success = { keyIdx, modelIdx, key, model, text: r.text! };
          break outer;
        }
        // Only switch to next key if it's an authentication/authorization error with the API key itself
        // 404 (model deprecated/not found), 429 (quota), and 5xx (server errors) will continue trying the next model in MODEL_CHAIN
        const isKeyAuthError = r.status === 401 || r.status === 403 || (r.status === 400 && /API_?KEY/i.test(r.error || ''));
        if (isKeyAuthError) break;
      }
    }

    if (!success) {
      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'failed', content_type: contentType,
        error: 'All key×model combinations failed', attempts,
      });
      return new Response(JSON.stringify({ ok: false, error: 'All key×model failed', attempts }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let insertedId = '';
    let insertedTitle = '';

    if (contentType === 'skill') {
      // Parse markdown
      const parsed = parseSkillMarkdown(success.text);
      const cleanTitle = sanitizeTitle(parsed.title || topic).slice(0, 200);
      const description = parsed.description ? sanitizeTitle(parsed.description) : null;
      const useCase = parsed.use_case ? sanitizeTitle(parsed.use_case) : null;
      
      // Merge AI generated tags with topic words
      const topicWords = topic.toLowerCase().split(/\s+/).filter(w => w.length > 3).slice(0, 3);
      const combinedTags = [...parsed.tags, segment.replace(/_/g, ' '), ...topicWords];
      const tags = sanitizeTags(combinedTags);

      const { data: skillRow, error: sErr } = await supabase.from('ai_skills').insert({
        title: cleanTitle,
        skill_content: success.text.replace(/^```(?:markdown)?\s*/i, '').replace(/```\s*$/i, '').trim(),
        description,
        use_case: useCase,
        segment,
        skill_category_id: SEGMENT_SKILL_CATEGORY_ID[segment] ?? null,
        tags,
        status: 'published',
        is_active: true,
        is_auto_generated: true,
      }).select().single();
      if (sErr) throw sErr;
      insertedId = skillRow.id;
      insertedTitle = skillRow.title;

      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'success', content_type: 'skill',
        used_key_label: success.key.label, used_model: success.model,
        skill_id: skillRow.id, attempts,
      });
    } else {
      let parsed: any;
      try { parsed = parseJsonLoose(success.text); }
      catch (e: any) {
        await supabase.from('auto_prompt_logs').insert({
          time_slot: slot, segment, topic, status: 'parse_error', content_type: 'prompt',
          used_key_label: success.key.label, used_model: success.model,
          error: `Parse fail: ${e.message}. Raw: ${success.text.slice(0, 300)}`, attempts,
        });
        return new Response(JSON.stringify({ ok: false, error: 'Parse error', raw: success.text }), {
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

      // Payload table adalah sumber kanonik isi prompt (dibaca via get_prompt_access)
      await supabase.from('prompt_payloads').upsert({
        prompt_id: inserted.id,
        content: String(parsed.content || ''),
        sections: Array.isArray(parsed.sections) ? parsed.sections : null,
      }, { onConflict: 'prompt_id' });


      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'success', content_type: 'prompt',
        used_key_label: success.key.label, used_model: success.model,
        prompt_id: inserted.id, attempts,
      });
    }

    // Update sticky + last_used on key
    const nextModelIdx = (success.modelIdx + 1) % MODEL_CHAIN.length;
    const nextKeyIdx = nextModelIdx === 0 ? (success.keyIdx + 1) % keys.length : success.keyIdx;
    await supabase.from('gemini_api_keys').update({
      last_used_at: new Date().toISOString(),
      last_used_model: success.model,
      last_error: null,
    }).eq('id', success.key.id);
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
