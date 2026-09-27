
-- 1. Create enums
CREATE TYPE public.member_tier AS ENUM ('free', 'premium', 'vip');
CREATE TYPE public.material_type AS ENUM ('image', 'caption', 'video', 'bundle');

-- 2. Create member_profiles table
CREATE TABLE public.member_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  whatsapp text,
  tier public.member_tier NOT NULL DEFAULT 'free',
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;

-- 3. Create promo_materials table
CREATE TABLE public.promo_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  type public.material_type NOT NULL,
  min_tier public.member_tier NOT NULL DEFAULT 'free',
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.promo_materials ENABLE ROW LEVEL SECURITY;

-- 4. Create promo_material_files table
CREATE TABLE public.promo_material_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id uuid NOT NULL REFERENCES public.promo_materials(id) ON DELETE CASCADE,
  file_url text NOT NULL,
  file_type text NOT NULL DEFAULT 'image',
  file_name text NOT NULL,
  caption text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.promo_material_files ENABLE ROW LEVEL SECURITY;

-- 5. Security definer function to get member tier
CREATE OR REPLACE FUNCTION public.get_member_tier(_user_id uuid)
RETURNS public.member_tier
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT tier FROM public.member_profiles
  WHERE user_id = _user_id AND is_approved = true
  LIMIT 1
$$;

-- 6. Helper function for tier comparison
CREATE OR REPLACE FUNCTION public.tier_gte(_user_tier public.member_tier, _required_tier public.member_tier)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE _required_tier
    WHEN 'free' THEN true
    WHEN 'premium' THEN _user_tier IN ('premium', 'vip')
    WHEN 'vip' THEN _user_tier = 'vip'
    ELSE false
  END
$$;

-- 7. RLS policies for member_profiles
CREATE POLICY "Users can view own profile"
ON public.member_profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
ON public.member_profiles FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can do everything on member_profiles"
ON public.member_profiles FOR ALL
USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone can insert own member profile"
ON public.member_profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 8. RLS policies for promo_materials
CREATE POLICY "Admins can do everything on promo_materials"
ON public.promo_materials FOR ALL
USING (public.is_admin(auth.uid()));

CREATE POLICY "Members can view accessible materials"
ON public.promo_materials FOR SELECT
USING (
  is_active = true
  AND public.tier_gte(
    public.get_member_tier(auth.uid()),
    min_tier
  )
);

-- 9. RLS policies for promo_material_files
CREATE POLICY "Admins can do everything on promo_material_files"
ON public.promo_material_files FOR ALL
USING (public.is_admin(auth.uid()));

CREATE POLICY "Members can view files of accessible materials"
ON public.promo_material_files FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.promo_materials pm
    WHERE pm.id = material_id
    AND pm.is_active = true
    AND public.tier_gte(
      public.get_member_tier(auth.uid()),
      pm.min_tier
    )
  )
);

-- 10. Trigger for auto-creating member_profiles on signup
CREATE OR REPLACE FUNCTION public.handle_new_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.member_profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email))
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_member
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_member();

-- 11. Updated_at triggers
CREATE TRIGGER update_member_profiles_updated_at
BEFORE UPDATE ON public.member_profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_promo_materials_updated_at
BEFORE UPDATE ON public.promo_materials
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 12. Storage bucket for promo materials
INSERT INTO storage.buckets (id, name, public) VALUES ('promo-materials', 'promo-materials', false);

-- 13. Storage RLS policies
CREATE POLICY "Authenticated users can download promo materials"
ON storage.objects FOR SELECT
USING (bucket_id = 'promo-materials' AND auth.role() = 'authenticated');

CREATE POLICY "Admins can upload promo materials"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Admins can update promo materials"
ON storage.objects FOR UPDATE
USING (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete promo materials"
ON storage.objects FOR DELETE
USING (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));


-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.member_profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_profiles TO service_role;

GRANT SELECT ON public.promo_materials TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_materials TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_materials TO service_role;

GRANT SELECT ON public.promo_material_files TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_material_files TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.promo_material_files TO service_role;

