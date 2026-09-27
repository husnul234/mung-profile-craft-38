
-- Enum for segments
CREATE TYPE public.auto_prompt_segment AS ENUM ('guru', 'content_creator', 'digital_product_creator');
CREATE TYPE public.auto_prompt_time_slot AS ENUM ('pagi', 'siang', 'sore');

-- Gemini API Keys
CREATE TABLE public.gemini_api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  api_key TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  last_used_at TIMESTAMPTZ,
  last_used_model TEXT,
  last_error TEXT,
  sticky_key_idx INTEGER,
  sticky_model_idx INTEGER,
  sticky_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.gemini_api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage gemini api keys"
  ON public.gemini_api_keys FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_gemini_api_keys_updated
  BEFORE UPDATE ON public.gemini_api_keys
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto Prompt Topics
CREATE TABLE public.auto_prompt_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  segment public.auto_prompt_segment NOT NULL,
  topic TEXT NOT NULL,
  time_slot public.auto_prompt_time_slot,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.auto_prompt_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage auto prompt topics"
  ON public.auto_prompt_topics FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_auto_prompt_topics_updated
  BEFORE UPDATE ON public.auto_prompt_topics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto Prompt Logs
CREATE TABLE public.auto_prompt_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  time_slot public.auto_prompt_time_slot,
  segment public.auto_prompt_segment,
  topic TEXT,
  used_key_label TEXT,
  used_model TEXT,
  status TEXT NOT NULL,
  error TEXT,
  prompt_id UUID,
  attempts JSONB
);

ALTER TABLE public.auto_prompt_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read auto prompt logs"
  ON public.auto_prompt_logs FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins insert auto prompt logs"
  ON public.auto_prompt_logs FOR INSERT
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins delete auto prompt logs"
  ON public.auto_prompt_logs FOR DELETE
  USING (public.is_admin(auth.uid()));

-- Tag column on prompts table
ALTER TABLE public.prompts ADD COLUMN IF NOT EXISTS is_auto_generated BOOLEAN NOT NULL DEFAULT false;


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.gemini_api_keys TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gemini_api_keys TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gemini_api_keys TO service_role;

GRANT SELECT ON public.auto_prompt_topics TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_prompt_topics TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_prompt_topics TO service_role;

GRANT SELECT ON public.auto_prompt_logs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_prompt_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_prompt_logs TO service_role;

