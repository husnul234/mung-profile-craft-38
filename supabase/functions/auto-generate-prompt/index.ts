// Auto-generate prompt edge function — Gemini BYOK with multi-key × multi-model rotation
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const MODEL_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
];

type Segment = 'guru' | 'content_creator' | 'digital_product_creator';
type TimeSlot = 'pagi' | 'siang' | 'sore';

const SEGMENT_LABEL: Record<Segment, string> = {
  guru: 'guru / pendidik',
  content_creator: 'content creator',
  digital_product_creator: 'digital product creator',
};

function buildMetaPrompt(segment: Segment, topic: string, slot: TimeSlot): string {
  return `Kamu adalah pakar prompt engineering Bahasa Indonesia. Buat 1 prompt SIAP PAKAI berkualitas tinggi untuk ${SEGMENT_LABEL[segment]} dengan topik: "${topic}" (slot ${slot}).

Output WAJIB JSON valid (tanpa markdown fence), schema:
{
  "title": "judul singkat menarik (maks 80 char)",
  "description": "1-2 kalimat manfaat prompt ini bagi user",
  "content": "isi prompt utama yang siap di-copy paste ke ChatGPT/Gemini, gunakan placeholder [DALAM KURUNG SIKU] untuk variabel yang harus diisi user. Minimal 400 karakter, terstruktur, jelas role/task/format/constraint.",
  "tags": ["3-5 tag pendek lowercase relevan"],
  "sections": [
    { "label": "Cara Pakai", "text": "instruksi singkat 2-4 langkah pemakaian" },
    { "label": "Contoh Output", "text": "contoh singkat hasil yang diharapkan" }
  ]
}

Bahasa: Indonesia. Hindari basa-basi. Hanya JSON.`;
}

async function callGemini(apiKey: string, model: string, prompt: string): Promise<{ ok: boolean; text?: string; error?: string; status?: number }> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 8192, responseMimeType: 'application/json' },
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

    // Deterministic segment rotation per day × slot so each slot gets a different segment daily.
    // Cycle: [guru, content_creator, digital_product_creator]
    const SEGMENT_CYCLE: Segment[] = ['guru', 'content_creator', 'digital_product_creator'];
    const SLOT_IDX: Record<TimeSlot, number> = { pagi: 0, siang: 1, sore: 2 };
    const wibNow = new Date(Date.now() + 7 * 3600_000);
    const dayOfYear = Math.floor((wibNow.getTime() - Date.UTC(wibNow.getUTCFullYear(), 0, 0)) / 86400000);
    const rotatedSegment: Segment = SEGMENT_CYCLE[(dayOfYear + SLOT_IDX[slot]) % 3];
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

    const metaPrompt = buildMetaPrompt(segment, topic, slot);
    const attempts: any[] = [];
    let success: { keyIdx: number; modelIdx: number; key: any; model: string; text: string } | null = null;

    outer: for (let i = 0; i < keys.length; i++) {
      const keyIdx = (startKeyIdx + i) % keys.length;
      const key = keys[keyIdx];
      for (let j = 0; j < MODEL_CHAIN.length; j++) {
        const modelIdx = (startModelIdx + j) % MODEL_CHAIN.length;
        const model = MODEL_CHAIN[modelIdx];
        const r = await callGemini(key.api_key, model, metaPrompt);
        attempts.push({ key: key.label, model, ok: r.ok, error: r.error?.slice(0, 200), status: r.status });
        if (r.ok) {
          success = { keyIdx, modelIdx, key, model, text: r.text! };
          break outer;
        }
        // 429 or 5xx → try next model; auth errors → next key
        if (r.status && r.status >= 400 && r.status < 500 && r.status !== 429) break;
      }
    }

    if (!success) {
      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'failed',
        error: 'All key×model combinations failed', attempts,
      });
      return new Response(JSON.stringify({ ok: false, error: 'All key×model failed', attempts }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let parsed: any;
    try { parsed = parseJsonLoose(success.text); }
    catch (e: any) {
      await supabase.from('auto_prompt_logs').insert({
        time_slot: slot, segment, topic, status: 'parse_error',
        used_key_label: success.key.label, used_model: success.model,
        error: `Parse fail: ${e.message}. Raw: ${success.text.slice(0, 300)}`, attempts,
      });
      return new Response(JSON.stringify({ ok: false, error: 'Parse error', raw: success.text }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Insert prompt
    const { data: inserted, error: insErr } = await supabase.from('prompts').insert({
      title: String(parsed.title || topic).slice(0, 200),
      content: String(parsed.content || ''),
      description: parsed.description ? String(parsed.description) : null,
      tags: Array.isArray(parsed.tags) ? parsed.tags.map(String).slice(0, 8) : [segment],
      sections: Array.isArray(parsed.sections) ? parsed.sections : null,
      status: 'published',
      is_active: true,
      is_auto_generated: true,
    }).select().single();
    if (insErr) throw insErr;

    // Update sticky + last_used on key
    const nextModelIdx = (success.modelIdx + 1) % MODEL_CHAIN.length;
    const nextKeyIdx = nextModelIdx === 0 ? (success.keyIdx + 1) % keys.length : success.keyIdx;
    await supabase.from('gemini_api_keys').update({
      last_used_at: new Date().toISOString(),
      last_used_model: success.model,
      last_error: null,
    }).eq('id', success.key.id);
    // Sticky stored on the first key row (global pointer)
    await supabase.from('gemini_api_keys').update({
      sticky_key_idx: nextKeyIdx, sticky_model_idx: nextModelIdx, sticky_date: today,
    }).eq('id', keys[0].id);

    // Update topic last_used
    await supabase.from('auto_prompt_topics').update({ last_used_at: new Date().toISOString() }).eq('id', picked.id);

    // Log success
    await supabase.from('auto_prompt_logs').insert({
      time_slot: slot, segment, topic, status: 'success',
      used_key_label: success.key.label, used_model: success.model,
      prompt_id: inserted.id, attempts,
    });

    return new Response(JSON.stringify({ ok: true, prompt_id: inserted.id, title: inserted.title, segment, topic, slot }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ ok: false, error: e?.message || 'Unknown error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
