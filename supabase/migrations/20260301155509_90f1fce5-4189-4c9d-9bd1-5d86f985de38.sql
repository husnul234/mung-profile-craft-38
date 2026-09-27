
CREATE TABLE public.social_proof_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  is_active boolean NOT NULL DEFAULT true,
  message_template text NOT NULL DEFAULT '{name} baru saja membeli {product} 🎉',
  description text NOT NULL DEFAULT 'Bergabunglah dengan komunitas pendidik inovatif!',
  names text[] NOT NULL DEFAULT ARRAY['Ahmad Rizki', 'Siti Nurhaliza', 'Budi Santoso', 'Dewi Kartika', 'Eko Prasetyo', 'Fitri Handayani', 'Galih Permana', 'Hana Susanti', 'Indra Wijaya', 'Jihan Amelia', 'Kurnia Sari', 'Lukman Hakim', 'Maya Putri', 'Nugroho Adi', 'Okta Fitriani', 'Putra Rahman', 'Rizal Fauzi', 'Shinta Devi', 'Taufik Hidayat', 'Zahra Maharani'],
  products text[] NOT NULL DEFAULT ARRAY['Ecourse Vibe Coding for Teacher', 'Modul Ajar Online', 'Template RPP Digital'],
  min_interval_seconds integer NOT NULL DEFAULT 15,
  max_interval_seconds integer NOT NULL DEFAULT 45,
  initial_delay_seconds integer NOT NULL DEFAULT 10,
  duration_ms integer NOT NULL DEFAULT 4000,
  show_on_landing boolean NOT NULL DEFAULT true,
  show_on_member boolean NOT NULL DEFAULT false,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_proof_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on social_proof_settings"
ON public.social_proof_settings FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Public can view social_proof_settings"
ON public.social_proof_settings FOR SELECT
USING (true);

-- Seed default row
INSERT INTO public.social_proof_settings (id) VALUES (gen_random_uuid());


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.social_proof_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.social_proof_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.social_proof_settings TO service_role;

