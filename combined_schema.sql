-- ========================================================
-- COMBINED SCHEMA FOR HUSNUL BIOPAGE
-- Total migrations: 70
-- Generated on: 2026-09-13T13:28:34.310Z
-- ========================================================


-- --------------------------------------------------------
-- MIGRATION: 20251120050956_cb08859c-0599-4a66-8ea2-c3a95beff76c.sql
-- --------------------------------------------------------
-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table (separate for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = $1 AND role = 'admin'
  )
$$;

-- Profile configuration table
CREATE TABLE public.profiles_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  avatar_url TEXT,
  whatsapp TEXT,
  youtube TEXT,
  facebook TEXT,
  instagram TEXT,
  threads TEXT,
  shop_link TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles_config ENABLE ROW LEVEL SECURITY;

-- Free resources table
CREATE TABLE public.free_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  link TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.free_resources ENABLE ROW LEVEL SECURITY;

-- Products table
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  image_url TEXT NOT NULL,
  link TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Workshop items table
CREATE TABLE public.workshop_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  url TEXT,
  is_locked BOOLEAN DEFAULT false,
  password TEXT,
  type TEXT NOT NULL CHECK (type IN ('training', 'gallery')),
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.workshop_items ENABLE ROW LEVEL SECURITY;

-- Tools table (GPT Cards & Copy Cards)
CREATE TABLE public.tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  link TEXT,
  icon TEXT,
  category TEXT NOT NULL CHECK (category IN ('pm', 'kbc')),
  type TEXT NOT NULL CHECK (type IN ('gpt', 'copy')),
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;

-- Section passwords table
CREATE TABLE public.section_passwords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_name TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.section_passwords ENABLE ROW LEVEL SECURITY;

-- Analytics views table (real-time tracking)
CREATE TABLE public.analytics_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  section_name TEXT NOT NULL,
  item_id UUID,
  item_title TEXT,
  viewed_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.analytics_views ENABLE ROW LEVEL SECURITY;

-- Analytics clicks table (real-time tracking)
CREATE TABLE public.analytics_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  section_name TEXT NOT NULL,
  item_id UUID,
  item_title TEXT,
  click_type TEXT NOT NULL,
  clicked_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.analytics_clicks ENABLE ROW LEVEL SECURITY;

-- Analytics time spent table
CREATE TABLE public.analytics_time_spent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  section_name TEXT NOT NULL,
  item_id UUID,
  time_seconds INTEGER NOT NULL DEFAULT 0,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.analytics_time_spent ENABLE ROW LEVEL SECURITY;

-- RLS Policies for public read access
CREATE POLICY "Public can view active profiles" ON public.profiles_config
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Public can view active resources" ON public.free_resources
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public can view active products" ON public.products
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public can view active workshops" ON public.workshop_items
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public can view active tools" ON public.tools
  FOR SELECT TO anon, authenticated USING (is_active = true);

CREATE POLICY "Public can view section passwords" ON public.section_passwords
  FOR SELECT TO anon, authenticated USING (true);

-- RLS Policies for admin full access
CREATE POLICY "Admins can do everything on profiles" ON public.profiles_config
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on resources" ON public.free_resources
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on products" ON public.products
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on workshops" ON public.workshop_items
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on tools" ON public.tools
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can do everything on passwords" ON public.section_passwords
  FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can view user roles" ON public.user_roles
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- RLS Policies for analytics (public can insert, admin can view)
CREATE POLICY "Anyone can insert analytics views" ON public.analytics_views
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Admins can view analytics views" ON public.analytics_views
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone can insert analytics clicks" ON public.analytics_clicks
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Admins can view analytics clicks" ON public.analytics_clicks
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

CREATE POLICY "Anyone can insert analytics time spent" ON public.analytics_time_spent
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Admins can view analytics time spent" ON public.analytics_time_spent
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- Indexes for better performance
CREATE INDEX idx_analytics_views_session ON public.analytics_views(session_id);
CREATE INDEX idx_analytics_views_section ON public.analytics_views(section_name);
CREATE INDEX idx_analytics_views_date ON public.analytics_views(viewed_at DESC);

CREATE INDEX idx_analytics_clicks_session ON public.analytics_clicks(session_id);
CREATE INDEX idx_analytics_clicks_section ON public.analytics_clicks(section_name);
CREATE INDEX idx_analytics_clicks_date ON public.analytics_clicks(clicked_at DESC);

CREATE INDEX idx_analytics_time_session ON public.analytics_time_spent(session_id);
CREATE INDEX idx_analytics_time_section ON public.analytics_time_spent(section_name);
CREATE INDEX idx_analytics_time_date ON public.analytics_time_spent(recorded_at DESC);

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_config_updated_at BEFORE UPDATE ON public.profiles_config
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_free_resources_updated_at BEFORE UPDATE ON public.free_resources
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_workshop_items_updated_at BEFORE UPDATE ON public.workshop_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_tools_updated_at BEFORE UPDATE ON public.tools
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_section_passwords_updated_at BEFORE UPDATE ON public.section_passwords
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20251120051328_4f65918f-46e4-40a7-849e-7bd9116e300f.sql
-- --------------------------------------------------------
-- Fix search_path for update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- --------------------------------------------------------
-- MIGRATION: 20251120052946_6a0e2a49-ff4b-4892-b990-5e1d301922b7.sql
-- --------------------------------------------------------
-- Add image_url column to workshop_items for gallery type
ALTER TABLE public.workshop_items ADD COLUMN image_url TEXT;

-- --------------------------------------------------------
-- MIGRATION: 20251120061356_ac97a6c5-fe21-469e-9a89-06e6ddb621fb.sql
-- --------------------------------------------------------
-- Create function to auto-assign admin role for specific email
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Auto-assign admin role for jagofeedmediatama@gmail.com
  IF NEW.email = 'jagofeedmediatama@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin');
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger to run after user signup
DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_admin
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_admin_user();

-- --------------------------------------------------------
-- MIGRATION: 20251120061843_0d475c4e-d316-45b9-88f6-d367fd2d7523.sql
-- --------------------------------------------------------
-- Allow users to read their own role from user_roles table
CREATE POLICY "Users can read their own role"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- --------------------------------------------------------
-- MIGRATION: 20251120063234_fd0da658-f689-4f3b-85dd-289f14f5c53b.sql
-- --------------------------------------------------------
-- Create storage bucket for product images
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true);

-- RLS Policies for product-images bucket

-- Allow public to view product images
CREATE POLICY "Public can view product images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- Allow admins to upload product images
CREATE POLICY "Admins can upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images' AND
  (SELECT is_admin(auth.uid()))
);

-- Allow admins to update product images
CREATE POLICY "Admins can update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (SELECT is_admin(auth.uid()))
);

-- Allow admins to delete product images
CREATE POLICY "Admins can delete product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images' AND
  (SELECT is_admin(auth.uid()))
);

-- --------------------------------------------------------
-- MIGRATION: 20251120074123_b83001db-62de-461b-80af-e72725bf2d13.sql
-- --------------------------------------------------------
-- Create content_blocks table for dynamic page builder
CREATE TABLE public.content_blocks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL, -- 'text', 'tools', 'products', 'workshops', 'resources', 'custom_html'
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb, -- Flexible content storage
  layout_style TEXT NOT NULL DEFAULT 'default', -- 'default', 'grid', 'large_image', 'compact'
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create layout_preferences table for global layout settings
CREATE TABLE public.layout_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  preference_key TEXT NOT NULL UNIQUE,
  preference_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.content_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.layout_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies for content_blocks
CREATE POLICY "Admins can do everything on content blocks"
  ON public.content_blocks
  FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active content blocks"
  ON public.content_blocks
  FOR SELECT
  USING (is_active = true);

-- RLS Policies for layout_preferences
CREATE POLICY "Admins can do everything on layout preferences"
  ON public.layout_preferences
  FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view layout preferences"
  ON public.layout_preferences
  FOR SELECT
  USING (true);

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_content_blocks_updated_at
  BEFORE UPDATE ON public.content_blocks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_layout_preferences_updated_at
  BEFORE UPDATE ON public.layout_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default layout preference
INSERT INTO public.layout_preferences (preference_key, preference_value)
VALUES ('default_layout', '{"style": "default", "enable_block_system": false}'::jsonb);

-- Create indexes for performance
CREATE INDEX idx_content_blocks_order ON public.content_blocks(order_index);
CREATE INDEX idx_content_blocks_type ON public.content_blocks(type);
CREATE INDEX idx_content_blocks_active ON public.content_blocks(is_active);

-- --------------------------------------------------------
-- MIGRATION: 20251129230623_bd9a11ce-fbca-4cfa-be75-dfb117b13f33.sql
-- --------------------------------------------------------
-- Create avatars storage bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true);

-- Create RLS policies for avatars bucket
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update their own avatars"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can delete their own avatars"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
);

-- --------------------------------------------------------
-- MIGRATION: 20251130000240_50757f83-1134-42b4-ac3f-aa197e7b1e73.sql
-- --------------------------------------------------------
-- Create announcements table
CREATE TABLE public.announcements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info', -- info, success, warning, error
  is_active BOOLEAN DEFAULT true,
  start_date TIMESTAMP WITH TIME ZONE DEFAULT now(),
  end_date TIMESTAMP WITH TIME ZONE,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Admin can do everything
CREATE POLICY "Admins can do everything on announcements"
ON public.announcements
FOR ALL
TO authenticated
USING (is_admin(auth.uid()));

-- Public can view active announcements
CREATE POLICY "Public can view active announcements"
ON public.announcements
FOR SELECT
TO public
USING (
  is_active = true 
  AND start_date <= now() 
  AND (end_date IS NULL OR end_date >= now())
);

-- Create trigger for updated_at
CREATE TRIGGER update_announcements_updated_at
BEFORE UPDATE ON public.announcements
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20251130011459_e7076ee0-93ee-4946-bd9f-28552a20ee8d.sql
-- --------------------------------------------------------
-- Add position column to content_blocks table for slot-based positioning
ALTER TABLE public.content_blocks
ADD COLUMN position text DEFAULT 'middle' CHECK (position IN ('header', 'priority', 'after_priority', 'tools', 'services', 'products', 'contact', 'footer', 'middle'));

-- --------------------------------------------------------
-- MIGRATION: 20251130015325_0ea1556d-9228-4fbf-b3a5-a58b11810acf.sql
-- --------------------------------------------------------
-- Add new columns to products table for enhanced product display
ALTER TABLE products
ADD COLUMN description TEXT,
ADD COLUMN price NUMERIC(12,0),
ADD COLUMN original_price NUMERIC(12,0),
ADD COLUMN button_text TEXT DEFAULT 'BELI',
ADD COLUMN button_color TEXT DEFAULT 'green',
ADD COLUMN button_icon TEXT DEFAULT 'ShoppingCart';

-- --------------------------------------------------------
-- MIGRATION: 20251130034633_c3945282-ebac-437d-8b43-57c1e58e331e.sql
-- --------------------------------------------------------
-- Add RLS policy to allow users to update their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles_config
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- --------------------------------------------------------
-- MIGRATION: 20260119054618_7ddf140e-8539-4e8f-86c4-979c7926888c.sql
-- --------------------------------------------------------
-- Create storage bucket for resource images
INSERT INTO storage.buckets (id, name, public)
VALUES ('resource-images', 'resource-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public read access to resource images
CREATE POLICY "Resource images are publicly accessible"
ON storage.objects
FOR SELECT
USING (bucket_id = 'resource-images');

-- Allow authenticated users to upload resource images
CREATE POLICY "Authenticated users can upload resource images"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'resource-images' AND auth.role() = 'authenticated');

-- Allow authenticated users to update their uploaded resource images
CREATE POLICY "Authenticated users can update resource images"
ON storage.objects
FOR UPDATE
USING (bucket_id = 'resource-images' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete resource images
CREATE POLICY "Authenticated users can delete resource images"
ON storage.objects
FOR DELETE
USING (bucket_id = 'resource-images' AND auth.role() = 'authenticated');

-- --------------------------------------------------------
-- MIGRATION: 20260125032927_e527b1d5-2d76-45d4-925e-2554485d36ba.sql
-- --------------------------------------------------------
-- Create service_items table for CTA and Service cards (Vibe Coding, Private AI, Guru Mahir)
CREATE TABLE public.service_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link TEXT,
  icon TEXT,
  type TEXT NOT NULL CHECK (type IN ('cta', 'service')),
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.service_items ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Admins can do everything on service_items"
ON public.service_items
FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active service_items"
ON public.service_items
FOR SELECT
USING (is_active = true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_service_items_updated_at
BEFORE UPDATE ON public.service_items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default data for existing hardcoded items
INSERT INTO public.service_items (title, description, image_url, link, icon, type, order_index) VALUES
('Vibe Coding', 'Bikin Web & App dengan AI', '/workshop-images/slide-1.jpeg', 'https://youtu.be/y-w56sNAjsc?si=RRUcJbCa3WKfAKTf', 'Sparkles', 'cta', 0),
('Private AI Session', 'Belajar AI 1-on-1 via Zoom', '/workshop-images/slide-2.jpeg', 'https://lynk.id/pakhusnul/vPyL7oE', 'Bot', 'service', 1),
('Grup Komunitas', 'Gabung WA Group AI Enthusiast', '/workshop-images/slide-3.jpg', 'https://chat.whatsapp.com/LxZPAOuJtOaGqXqJSa0ywV', 'Users', 'service', 2);

-- --------------------------------------------------------
-- MIGRATION: 20260214150414_92c0bd2a-5813-4176-822a-5c3ee8faea31.sql
-- --------------------------------------------------------
CREATE TABLE public.tutorials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  url text NOT NULL,
  duration text,
  platform text DEFAULT 'YouTube',
  thumbnail_url text,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.tutorials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active tutorials"
  ON public.tutorials FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage tutorials"
  ON public.tutorials FOR ALL
  USING (public.is_admin(auth.uid()));

INSERT INTO public.tutorials (title, url, duration, platform, order_index) VALUES
  ('Custom GPT Setup Guide', 'https://www.youtube.com/@miztergood4473', '10 min', 'YouTube', 0),
  ('Gemini Game Gen', 'https://www.youtube.com/@miztergood4473', '15 min', 'YouTube', 1);

-- --------------------------------------------------------
-- MIGRATION: 20260215113928_baa904fd-ff0f-4720-b5ec-6f7a75d9956f.sql
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- MIGRATION: 20260215113939_21020f4b-4847-4e75-9105-bb51a0a24116.sql
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.tier_gte(_user_tier public.member_tier, _required_tier public.member_tier)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE _required_tier
    WHEN 'free' THEN true
    WHEN 'premium' THEN _user_tier IN ('premium', 'vip')
    WHEN 'vip' THEN _user_tier = 'vip'
    ELSE false
  END
$$;

-- --------------------------------------------------------
-- MIGRATION: 20260215120016_5a9d5b01-51fa-4050-9e3c-dd2969e935c0.sql
-- --------------------------------------------------------
-- 1. Change type column from enum to text
ALTER TABLE public.promo_materials 
ALTER COLUMN type TYPE text USING type::text;

-- 2. Drop the enum type (no longer needed)
DROP TYPE IF EXISTS public.material_type;

-- 3. Add foreign key constraint for product_id -> products(id) on delete cascade
ALTER TABLE public.promo_materials
DROP CONSTRAINT IF EXISTS promo_materials_product_id_fkey;

ALTER TABLE public.promo_materials
ADD CONSTRAINT promo_materials_product_id_fkey 
FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

-- 4. Update RLS on promo_materials: all logged-in members can see all active materials (locked or not)
DROP POLICY IF EXISTS "Members can view accessible materials" ON public.promo_materials;

CREATE POLICY "Members can view all active materials"
ON public.promo_materials
FOR SELECT
USING (
  (is_active = true AND auth.uid() IS NOT NULL)
  OR is_admin(auth.uid())
);

-- 5. promo_material_files RLS stays the same (tier-gated via join)

-- --------------------------------------------------------
-- MIGRATION: 20260219080021_66d92d3d-d55d-4ca7-8cc3-c171a6f91763.sql
-- --------------------------------------------------------
-- Create prompt_categories table
CREATE TABLE public.prompt_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.prompt_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active prompt categories"
ON public.prompt_categories FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can do everything on prompt_categories"
ON public.prompt_categories FOR ALL
USING (is_admin(auth.uid()));

-- Create prompts table
CREATE TABLE public.prompts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category_id UUID REFERENCES public.prompt_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.prompts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published prompts"
ON public.prompts FOR SELECT
USING (is_active = true AND status = 'published');

CREATE POLICY "Admins can do everything on prompts"
ON public.prompts FOR ALL
USING (is_admin(auth.uid()));

-- Trigger for updated_at
CREATE TRIGGER update_prompts_updated_at
BEFORE UPDATE ON public.prompts
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket for prompt images
INSERT INTO storage.buckets (id, name, public) VALUES ('prompt-images', 'prompt-images', true);

CREATE POLICY "Public can view prompt images"
ON storage.objects FOR SELECT
USING (bucket_id = 'prompt-images');

CREATE POLICY "Admins can upload prompt images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'prompt-images' AND is_admin(auth.uid()));

CREATE POLICY "Admins can update prompt images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'prompt-images' AND is_admin(auth.uid()));

CREATE POLICY "Admins can delete prompt images"
ON storage.objects FOR DELETE
USING (bucket_id = 'prompt-images' AND is_admin(auth.uid()));

-- --------------------------------------------------------
-- MIGRATION: 20260219082452_df7b83eb-82c1-49ba-975f-a7ac5c2407e8.sql
-- --------------------------------------------------------
ALTER TABLE public.prompts ADD COLUMN sections JSONB DEFAULT NULL;

-- --------------------------------------------------------
-- MIGRATION: 20260219084519_88d3d2f1-c3b0-44a1-bcfd-f47c263d57cf.sql
-- --------------------------------------------------------
ALTER TABLE public.prompts ADD COLUMN preview_url TEXT DEFAULT NULL;
ALTER TABLE public.prompts ADD COLUMN preview_type TEXT NOT NULL DEFAULT 'image';

-- --------------------------------------------------------
-- MIGRATION: 20260222091425_49305b57-26ad-41b6-bc2c-8c3757853c42.sql
-- --------------------------------------------------------
ALTER TABLE public.analytics_views ADD COLUMN IF NOT EXISTS user_agent text;
ALTER TABLE public.analytics_views ADD COLUMN IF NOT EXISTS referrer text;

-- --------------------------------------------------------
-- MIGRATION: 20260225224021_c50c292e-9589-419f-9990-545b00fe5d22.sql
-- --------------------------------------------------------
CREATE TABLE public.free_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.free_apps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on free_apps"
  ON public.free_apps FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active free_apps"
  ON public.free_apps FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_free_apps_updated_at
  BEFORE UPDATE ON public.free_apps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260226000340_f4217b3e-43ca-4481-bdfc-711894b57035.sql
-- --------------------------------------------------------
-- Tabel custom_gpts
CREATE TABLE public.custom_gpts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.custom_gpts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on custom_gpts"
  ON public.custom_gpts FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active custom_gpts"
  ON public.custom_gpts FOR SELECT USING (is_active = true);
CREATE TRIGGER update_custom_gpts_updated_at
  BEFORE UPDATE ON public.custom_gpts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabel other_resources
CREATE TABLE public.other_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text NOT NULL,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.other_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can do everything on other_resources"
  ON public.other_resources FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Public can view active other_resources"
  ON public.other_resources FOR SELECT USING (is_active = true);
CREATE TRIGGER update_other_resources_updated_at
  BEFORE UPDATE ON public.other_resources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260226000904_11153e0a-d216-4766-95a8-e6be93a23e45.sql
-- --------------------------------------------------------
CREATE TABLE public.portfolios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  url text,
  image_url text,
  category text NOT NULL DEFAULT 'personal',
  type text NOT NULL DEFAULT 'other',
  tags text[] DEFAULT '{}',
  is_featured boolean DEFAULT false,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on portfolios"
  ON public.portfolios FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Public can view active portfolios"
  ON public.portfolios FOR SELECT
  USING (is_active = true);

CREATE TRIGGER update_portfolios_updated_at
  BEFORE UPDATE ON public.portfolios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260227022747_5bbb845c-d8e4-4f29-a547-1ae98fd65e71.sql
-- --------------------------------------------------------
ALTER TABLE promo_material_files ADD COLUMN content text;

-- --------------------------------------------------------
-- MIGRATION: 20260227025138_f9ec804b-aced-4ef4-b5b8-1b27f7946e50.sql
-- --------------------------------------------------------
-- LMS Courses table
CREATE TABLE public.lms_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  image_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lms_courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_courses"
  ON public.lms_courses FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members can view active courses"
  ON public.lms_courses FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL);

CREATE TRIGGER update_lms_courses_updated_at
  BEFORE UPDATE ON public.lms_courses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- LMS Lessons table
CREATE TABLE public.lms_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  content_type text NOT NULL DEFAULT 'text',
  content text,
  video_url text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lms_lessons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_lessons"
  ON public.lms_lessons FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members can view active lessons"
  ON public.lms_lessons FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.lms_courses c WHERE c.id = lms_lessons.course_id AND c.is_active = true
  ));

CREATE TRIGGER update_lms_lessons_updated_at
  BEFORE UPDATE ON public.lms_lessons
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260227053908_b867fa5a-0b6d-468d-a821-de3a2d9e7420.sql
-- --------------------------------------------------------
-- Create lms_students table
CREATE TABLE public.lms_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  whatsapp text,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lms_students ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Admins can do everything on lms_students"
ON public.lms_students FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own lms_student profile"
ON public.lms_students FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lms_student profile"
ON public.lms_students FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lms_student profile"
ON public.lms_students FOR UPDATE
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_lms_students_updated_at
BEFORE UPDATE ON public.lms_students
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update RLS on lms_courses: replace "auth.uid() IS NOT NULL" with lms_students check
DROP POLICY IF EXISTS "Members can view active courses" ON public.lms_courses;
CREATE POLICY "LMS students can view active courses"
ON public.lms_courses FOR SELECT
USING (
  (is_active = true) AND EXISTS (
    SELECT 1 FROM public.lms_students
    WHERE lms_students.user_id = auth.uid() AND lms_students.is_approved = true
  )
);

-- Update RLS on lms_lessons: replace existing member policy
DROP POLICY IF EXISTS "Members can view active lessons" ON public.lms_lessons;
CREATE POLICY "LMS students can view active lessons"
ON public.lms_lessons FOR SELECT
USING (
  (is_active = true) AND EXISTS (
    SELECT 1 FROM public.lms_students
    WHERE lms_students.user_id = auth.uid() AND lms_students.is_approved = true
  ) AND EXISTS (
    SELECT 1 FROM public.lms_courses c
    WHERE c.id = lms_lessons.course_id AND c.is_active = true
  )
);

-- --------------------------------------------------------
-- MIGRATION: 20260227154010_ece2b1fd-3120-4a4c-b1c2-303c36e1511e.sql
-- --------------------------------------------------------
-- 1. affiliate_settings (global config, 1 row)
CREATE TABLE public.affiliate_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  commission_percent numeric NOT NULL DEFAULT 10,
  cookie_days integer NOT NULL DEFAULT 30,
  min_payout numeric NOT NULL DEFAULT 50000,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_settings"
  ON public.affiliate_settings FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated users can view affiliate_settings"
  ON public.affiliate_settings FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- Seed default row
INSERT INTO public.affiliate_settings (commission_percent, cookie_days, min_payout, is_active)
VALUES (10, 30, 50000, true);

-- 2. affiliate_profiles (1 per member)
CREATE TABLE public.affiliate_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  referral_code text NOT NULL UNIQUE,
  custom_alias text UNIQUE,
  total_clicks integer NOT NULL DEFAULT 0,
  total_conversions integer NOT NULL DEFAULT 0,
  total_earned numeric NOT NULL DEFAULT 0,
  total_paid numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_profiles"
  ON public.affiliate_profiles FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Users can view own affiliate_profile"
  ON public.affiliate_profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own affiliate_profile"
  ON public.affiliate_profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own affiliate_profile"
  ON public.affiliate_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 3. product_commissions (override per product)
CREATE TABLE public.product_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  commission_percent numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(product_id)
);
ALTER TABLE public.product_commissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on product_commissions"
  ON public.product_commissions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated users can view product_commissions"
  ON public.product_commissions FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- 4. affiliate_clicks
CREATE TABLE public.affiliate_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  clicked_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text
);
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_clicks"
  ON public.affiliate_clicks FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own clicks"
  ON public.affiliate_clicks FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_clicks.affiliate_id AND ap.user_id = auth.uid()
  ));

CREATE POLICY "Anyone can insert affiliate_clicks"
  ON public.affiliate_clicks FOR INSERT
  WITH CHECK (true);

-- 5. affiliate_conversions
CREATE TABLE public.affiliate_conversions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  buyer_name text,
  buyer_contact text,
  sale_amount numeric NOT NULL,
  commission_percent numeric NOT NULL,
  commission_amount numeric NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);
ALTER TABLE public.affiliate_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_conversions"
  ON public.affiliate_conversions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own conversions"
  ON public.affiliate_conversions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_conversions.affiliate_id AND ap.user_id = auth.uid()
  ));

-- 6. affiliate_payouts
CREATE TABLE public.affiliate_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES public.affiliate_profiles(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  method text,
  reference text,
  notes text,
  paid_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.affiliate_payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_payouts"
  ON public.affiliate_payouts FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Affiliates can view own payouts"
  ON public.affiliate_payouts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_profiles ap
    WHERE ap.id = affiliate_payouts.affiliate_id AND ap.user_id = auth.uid()
  ));

-- 7. Function: generate random referral code
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  code text;
  exists_already boolean;
BEGIN
  LOOP
    code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    SELECT EXISTS(SELECT 1 FROM public.affiliate_profiles WHERE referral_code = code) INTO exists_already;
    IF NOT exists_already THEN
      RETURN code;
    END IF;
  END LOOP;
END;
$$;

-- 8. Trigger: auto-create affiliate_profile when member_profiles is inserted
CREATE OR REPLACE FUNCTION public.handle_new_affiliate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.affiliate_profiles (user_id, referral_code)
  VALUES (NEW.user_id, generate_referral_code())
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_member_profile_created_create_affiliate
  AFTER INSERT ON public.member_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_affiliate();

-- 9. Function to recalculate affiliate counters
CREATE OR REPLACE FUNCTION public.recalc_affiliate_counters(_affiliate_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_profiles SET
    total_clicks = (SELECT count(*) FROM public.affiliate_clicks WHERE affiliate_id = _affiliate_id),
    total_conversions = (SELECT count(*) FROM public.affiliate_conversions WHERE affiliate_id = _affiliate_id AND status IN ('approved', 'paid')),
    total_earned = COALESCE((SELECT sum(commission_amount) FROM public.affiliate_conversions WHERE affiliate_id = _affiliate_id AND status IN ('approved', 'paid')), 0),
    total_paid = COALESCE((SELECT sum(amount) FROM public.affiliate_payouts WHERE affiliate_id = _affiliate_id), 0)
  WHERE id = _affiliate_id;
END;
$$;

-- 10. Trigger to update click counter
CREATE OR REPLACE FUNCTION public.on_affiliate_click_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.affiliate_profiles
  SET total_clicks = total_clicks + 1
  WHERE id = NEW.affiliate_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_affiliate_click_inserted
  AFTER INSERT ON public.affiliate_clicks
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_click_insert();

-- 11. Trigger to update conversion counters
CREATE OR REPLACE FUNCTION public.on_affiliate_conversion_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalc_affiliate_counters(COALESCE(NEW.affiliate_id, OLD.affiliate_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER on_affiliate_conversion_changed
  AFTER INSERT OR UPDATE ON public.affiliate_conversions
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_conversion_change();

-- 12. Trigger to update payout counters
CREATE OR REPLACE FUNCTION public.on_affiliate_payout_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalc_affiliate_counters(COALESCE(NEW.affiliate_id, OLD.affiliate_id));
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER on_affiliate_payout_changed
  AFTER INSERT OR UPDATE ON public.affiliate_payouts
  FOR EACH ROW
  EXECUTE FUNCTION public.on_affiliate_payout_change();

-- --------------------------------------------------------
-- MIGRATION: 20260227155950_97a6be02-3a93-49c2-a067-02e5a2fffa97.sql
-- --------------------------------------------------------
INSERT INTO public.affiliate_profiles (user_id, referral_code)
SELECT mp.user_id, public.generate_referral_code()
FROM public.member_profiles mp
WHERE NOT EXISTS (
  SELECT 1 FROM public.affiliate_profiles ap WHERE ap.user_id = mp.user_id
);

-- --------------------------------------------------------
-- MIGRATION: 20260228013816_9e9e4d33-057d-4452-9f7a-3280cbcf42e6.sql
-- --------------------------------------------------------
ALTER TABLE public.affiliate_profiles
ADD COLUMN bank_name text,
ADD COLUMN bank_account_number text,
ADD COLUMN bank_account_name text;

-- --------------------------------------------------------
-- MIGRATION: 20260301094056_e4a2bea9-86df-4536-9524-ff23d51c109a.sql
-- --------------------------------------------------------
-- Make promo-materials bucket public
UPDATE storage.buckets SET public = true WHERE id = 'promo-materials';

-- RLS policies for storage
CREATE POLICY "Admin can upload promo materials"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Admin can delete promo materials"
ON storage.objects FOR DELETE
USING (bucket_id = 'promo-materials' AND public.is_admin(auth.uid()));

CREATE POLICY "Anyone can read promo materials"
ON storage.objects FOR SELECT
USING (bucket_id = 'promo-materials');

-- --------------------------------------------------------
-- MIGRATION: 20260301102350_beef01dc-7bba-47a8-bde1-4adcf40f9986.sql
-- --------------------------------------------------------
ALTER TABLE public.affiliate_conversions ADD COLUMN points integer NOT NULL DEFAULT 0;

-- --------------------------------------------------------
-- MIGRATION: 20260301155509_90f1fce5-4189-4c9d-9bd1-5d86f985de38.sql
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- MIGRATION: 20260306061925_47f5bf6d-407a-4cb7-95ea-8c9b04c339be.sql
-- --------------------------------------------------------
CREATE TABLE public.workshops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  link TEXT,
  button_text TEXT DEFAULT 'Selengkapnya',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.workshops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active workshops_table" ON public.workshops
  FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can do everything on workshops_table" ON public.workshops
  FOR ALL USING (is_admin(auth.uid()));

CREATE TRIGGER update_workshops_updated_at
  BEFORE UPDATE ON public.workshops
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260306063133_fdd28db7-ea15-4e4d-ac0c-bbcb4369fee7.sql
-- --------------------------------------------------------
-- Create lms-media storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('lms-media', 'lms-media', true)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload lms-media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'lms-media');

-- Allow public to read files
CREATE POLICY "Public can read lms-media"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'lms-media');

-- Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update lms-media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'lms-media');

-- Allow authenticated users to delete their uploads
CREATE POLICY "Authenticated users can delete lms-media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'lms-media');

-- --------------------------------------------------------
-- MIGRATION: 20260310132430_82d1054b-6621-48fe-b93c-38b2dd198ef2.sql
-- --------------------------------------------------------
-- affiliate_contests table
CREATE TABLE public.affiliate_contests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  start_date timestamp with time zone NOT NULL,
  end_date timestamp with time zone NOT NULL,
  daily_bonus jsonb NOT NULL DEFAULT '[]'::jsonb,
  final_bonus jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_contests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_contests"
  ON public.affiliate_contests FOR ALL
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can view active contests"
  ON public.affiliate_contests FOR SELECT
  TO authenticated
  USING (is_active = true);

-- affiliate_contest_products table (many-to-many)
CREATE TABLE public.affiliate_contest_products (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contest_id uuid NOT NULL REFERENCES public.affiliate_contests(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  UNIQUE(contest_id, product_id)
);

ALTER TABLE public.affiliate_contest_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on affiliate_contest_products"
  ON public.affiliate_contest_products FOR ALL
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can view contest products"
  ON public.affiliate_contest_products FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.affiliate_contests ac
    WHERE ac.id = affiliate_contest_products.contest_id AND ac.is_active = true
  ));

-- --------------------------------------------------------
-- MIGRATION: 20260310134132_3a31329e-0840-43f0-b2aa-ce48c9121955.sql
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_contest_leaderboard(p_contest_id uuid)
RETURNS TABLE (
  rank bigint,
  name text,
  total_points bigint,
  affiliate_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH contest AS (
    SELECT start_date, end_date FROM affiliate_contests WHERE id = p_contest_id
  ),
  contest_product_ids AS (
    SELECT product_id FROM affiliate_contest_products WHERE contest_id = p_contest_id
  ),
  scores AS (
    SELECT
      ac.affiliate_id,
      SUM(ac.points)::bigint AS total_points
    FROM affiliate_conversions ac, contest c
    WHERE ac.product_id IN (SELECT product_id FROM contest_product_ids)
      AND ac.status IN ('approved', 'paid')
      AND ac.created_at >= c.start_date
      AND ac.created_at <= c.end_date
    GROUP BY ac.affiliate_id
  )
  SELECT
    ROW_NUMBER() OVER (ORDER BY s.total_points DESC) AS rank,
    COALESCE(mp.full_name, ap.referral_code, '-') AS name,
    s.total_points,
    s.affiliate_id
  FROM scores s
  JOIN affiliate_profiles ap ON ap.id = s.affiliate_id
  LEFT JOIN member_profiles mp ON mp.user_id = ap.user_id
  ORDER BY s.total_points DESC;
$$;

-- --------------------------------------------------------
-- MIGRATION: 20260326162051_587551fd-aa3a-47c0-8c84-584ffe7a6c04.sql
-- --------------------------------------------------------
ALTER TABLE free_apps ADD COLUMN pricing_type text NOT NULL DEFAULT 'free';
ALTER TABLE free_apps ADD COLUMN price numeric NULL;

-- --------------------------------------------------------
-- MIGRATION: 20260327041435_2dde4720-e9c4-4be4-8aee-02e2a2adb375.sql
-- --------------------------------------------------------
ALTER TABLE free_apps ADD COLUMN access_url text NULL;

-- --------------------------------------------------------
-- MIGRATION: 20260402040313_6864ed5f-e1cd-490c-a26f-d82960c98537.sql
-- --------------------------------------------------------
-- Create member_bonuses table
CREATE TABLE public.member_bonuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL CHECK (source_type IN ('product', 'app')),
  source_id uuid NOT NULL,
  min_tier public.member_tier NOT NULL DEFAULT 'free',
  discount_percent numeric NOT NULL DEFAULT 100 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  discount_code text,
  custom_link text,
  is_active boolean NOT NULL DEFAULT true,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.member_bonuses ENABLE ROW LEVEL SECURITY;

-- Admin full access
CREATE POLICY "Admins can do everything on member_bonuses"
  ON public.member_bonuses FOR ALL
  USING (public.is_admin(auth.uid()));

-- Authenticated members can view active bonuses
CREATE POLICY "Members can view active bonuses"
  ON public.member_bonuses FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Updated_at trigger
CREATE TRIGGER update_member_bonuses_updated_at
  BEFORE UPDATE ON public.member_bonuses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260402041932_56f76446-54c9-44f0-aea0-4138bcb4bf4b.sql
-- --------------------------------------------------------
-- Create all tables first without policies

CREATE TABLE IF NOT EXISTS public.bonus_bundles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bonus_bundle_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid NOT NULL REFERENCES public.bonus_bundles(id) ON DELETE CASCADE,
  source_type text NOT NULL,
  source_id uuid NOT NULL,
  discount_percent numeric NOT NULL DEFAULT 100,
  discount_code text,
  custom_link text,
  order_index integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bonus_bundle_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id uuid NOT NULL REFERENCES public.bonus_bundles(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(bundle_id, member_id)
);

-- Enable RLS
ALTER TABLE public.bonus_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonus_bundle_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bonus_bundle_members ENABLE ROW LEVEL SECURITY;

-- Policies for bonus_bundles (the member policy was created before bonus_bundle_members existed, so recreate)
DROP POLICY IF EXISTS "Members can view active bundles they belong to" ON public.bonus_bundles;

CREATE POLICY "Members can view active bundles they belong to"
  ON public.bonus_bundles FOR SELECT TO authenticated
  USING (
    is_active = true
    AND EXISTS (
      SELECT 1 FROM public.bonus_bundle_members bbm
      WHERE bbm.bundle_id = bonus_bundles.id
        AND bbm.member_id IN (
          SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
        )
    )
  );

-- Trigger
CREATE TRIGGER update_bonus_bundles_updated_at
  BEFORE UPDATE ON public.bonus_bundles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260402042001_df5d6255-5d92-4ff9-a737-e91b7267e44f.sql
-- --------------------------------------------------------
-- bonus_bundle_items policies (were created in first failed migration, need to verify/recreate)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything on bonus_bundle_items' AND tablename = 'bonus_bundle_items') THEN
    CREATE POLICY "Admins can do everything on bonus_bundle_items"
      ON public.bonus_bundle_items FOR ALL TO public
      USING (is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Members can view items of their active bundles' AND tablename = 'bonus_bundle_items') THEN
    CREATE POLICY "Members can view items of their active bundles"
      ON public.bonus_bundle_items FOR SELECT TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.bonus_bundles bb
          JOIN public.bonus_bundle_members bbm ON bbm.bundle_id = bb.id
          WHERE bb.id = bonus_bundle_items.bundle_id
            AND bb.is_active = true
            AND bbm.member_id IN (
              SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
            )
        )
      );
  END IF;
END $$;

-- bonus_bundle_members policies
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can do everything on bonus_bundle_members' AND tablename = 'bonus_bundle_members') THEN
    CREATE POLICY "Admins can do everything on bonus_bundle_members"
      ON public.bonus_bundle_members FOR ALL TO public
      USING (is_admin(auth.uid()));
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Members can view own bundle memberships' AND tablename = 'bonus_bundle_members') THEN
    CREATE POLICY "Members can view own bundle memberships"
      ON public.bonus_bundle_members FOR SELECT TO authenticated
      USING (
        member_id IN (
          SELECT mp.id FROM public.member_profiles mp WHERE mp.user_id = auth.uid()
        )
      );
  END IF;
END $$;

-- --------------------------------------------------------
-- MIGRATION: 20260402062850_b28c4edb-9198-4715-847c-d915c7780ffd.sql
-- --------------------------------------------------------
CREATE POLICY "Admins can do everything on bonus_bundles"
  ON public.bonus_bundles FOR ALL
  USING (public.is_admin(auth.uid()));

-- --------------------------------------------------------
-- MIGRATION: 20260402091354_4ab8578f-c9a0-4470-b960-88ec89215c4d.sql
-- --------------------------------------------------------
ALTER TABLE public.affiliate_contests ADD COLUMN show_in_member boolean NOT NULL DEFAULT true;

-- --------------------------------------------------------
-- MIGRATION: 20260413040605_36996da1-c1fa-409c-98b5-540bc6e7b83b.sql
-- --------------------------------------------------------
CREATE TABLE public.bonus_text_contents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bonus_type text NOT NULL,
  bonus_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bonus_text_contents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin full access on bonus_text_contents"
  ON public.bonus_text_contents
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Authenticated can read bonus_text_contents"
  ON public.bonus_text_contents
  FOR SELECT TO authenticated
  USING (true);

-- --------------------------------------------------------
-- MIGRATION: 20260419053903_ffa817ea-a300-4623-897a-c1be9b8c74e3.sql
-- --------------------------------------------------------
-- 1. PROGRAMS table
CREATE TABLE public.private_class_programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  total_sessions INTEGER NOT NULL DEFAULT 1,
  price NUMERIC,
  is_active BOOLEAN NOT NULL DEFAULT true,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.private_class_programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_programs"
ON public.private_class_programs FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated view active private_class_programs"
ON public.private_class_programs FOR SELECT
TO authenticated
USING (is_active = true);

CREATE TRIGGER update_private_class_programs_updated_at
BEFORE UPDATE ON public.private_class_programs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. ENROLLMENTS table
CREATE TABLE public.private_class_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.private_class_programs(id) ON DELETE CASCADE,
  sessions_remaining INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pce_member ON public.private_class_enrollments(member_id);
CREATE INDEX idx_pce_program ON public.private_class_enrollments(program_id);

ALTER TABLE public.private_class_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_enrollments"
ON public.private_class_enrollments FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Members view own enrollments"
ON public.private_class_enrollments FOR SELECT
TO authenticated
USING (member_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid()));

CREATE TRIGGER update_private_class_enrollments_updated_at
BEFORE UPDATE ON public.private_class_enrollments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. SLOTS table
CREATE TABLE public.private_class_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id UUID REFERENCES public.private_class_programs(id) ON DELETE SET NULL,
  enrollment_id UUID REFERENCES public.private_class_enrollments(id) ON DELETE SET NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  student_id UUID REFERENCES public.member_profiles(id) ON DELETE SET NULL,
  meet_link TEXT,
  materials_url TEXT,
  notes TEXT,
  session_number INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pcs_start_time ON public.private_class_slots(start_time);
CREATE INDEX idx_pcs_student ON public.private_class_slots(student_id);
CREATE INDEX idx_pcs_status ON public.private_class_slots(status);

ALTER TABLE public.private_class_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage private_class_slots"
ON public.private_class_slots FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Members view available or own slots"
ON public.private_class_slots FOR SELECT
TO authenticated
USING (
  status = 'available'
  OR student_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Members can book available slots"
ON public.private_class_slots FOR UPDATE
TO authenticated
USING (status = 'available')
WITH CHECK (
  status = 'booked'
  AND student_id IN (SELECT id FROM public.member_profiles WHERE user_id = auth.uid())
);

CREATE TRIGGER update_private_class_slots_updated_at
BEFORE UPDATE ON public.private_class_slots
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. Trigger to auto adjust sessions_remaining
CREATE OR REPLACE FUNCTION public.handle_slot_booking_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- New booking: decrement
  IF TG_OP = 'UPDATE' AND OLD.status = 'available' AND NEW.status = 'booked' AND NEW.enrollment_id IS NOT NULL THEN
    UPDATE public.private_class_enrollments
    SET sessions_remaining = GREATEST(sessions_remaining - 1, 0)
    WHERE id = NEW.enrollment_id;
  END IF;

  -- Cancellation/release: increment back
  IF TG_OP = 'UPDATE' AND OLD.status = 'booked' AND NEW.status IN ('available', 'cancelled') AND OLD.enrollment_id IS NOT NULL THEN
    UPDATE public.private_class_enrollments
    SET sessions_remaining = sessions_remaining + 1
    WHERE id = OLD.enrollment_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER private_class_slots_booking_change
AFTER UPDATE ON public.private_class_slots
FOR EACH ROW EXECUTE FUNCTION public.handle_slot_booking_change();

-- --------------------------------------------------------
-- MIGRATION: 20260423023337_aa4c0b75-c0a0-41bd-af8f-3a0b1feb8909.sql
-- --------------------------------------------------------
create or replace view public.member_private_class_schedule as
select
  pcs.id,
  pcs.program_id,
  pcp.title as program_title,
  pcs.start_time,
  pcs.end_time,
  pcs.status
from public.private_class_slots pcs
left join public.private_class_programs pcp on pcp.id = pcs.program_id;

grant select on public.member_private_class_schedule to authenticated;

create or replace view public.member_private_class_summary as
select
  mp.user_id,
  count(*) filter (where pcs.status = 'booked' and pcs.student_id = mp.id and pcs.end_time >= now()) as upcoming_sessions,
  count(*) filter (where pcs.status = 'completed' and pcs.student_id = mp.id) as completed_sessions,
  coalesce(sum(pce.sessions_remaining) filter (where pce.status = 'active'), 0) as sessions_remaining,
  count(distinct pce.program_id) filter (where pce.status = 'active') as active_programs
from public.member_profiles mp
left join public.private_class_enrollments pce on pce.member_id = mp.id
left join public.private_class_slots pcs on pcs.student_id = mp.id
group by mp.user_id;

grant select on public.member_private_class_summary to authenticated;

-- --------------------------------------------------------
-- MIGRATION: 20260423023350_0267e0f0-3a45-4887-80a3-078cd959f781.sql
-- --------------------------------------------------------
alter view public.member_private_class_schedule set (security_invoker = true);
alter view public.member_private_class_summary set (security_invoker = true);

-- --------------------------------------------------------
-- MIGRATION: 20260501111818_82780e8c-809b-4f4b-b908-a578bb7ad4e8.sql
-- --------------------------------------------------------
-- ============================================
-- 1. PROGRAM MATERIALS (library per program)
-- ============================================
CREATE TABLE public.private_class_program_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  program_id UUID NOT NULL REFERENCES public.private_class_programs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  material_type TEXT NOT NULL DEFAULT 'file' CHECK (material_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcpm_program ON public.private_class_program_materials(program_id);
ALTER TABLE public.private_class_program_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage program materials"
  ON public.private_class_program_materials FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Enrolled members view program materials"
  ON public.private_class_program_materials FOR SELECT
  TO authenticated
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.program_id = private_class_program_materials.program_id
        AND mp.user_id = auth.uid()
        AND e.status = 'active'
    )
  );

CREATE TRIGGER set_pcpm_updated BEFORE UPDATE ON public.private_class_program_materials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 2. SLOT MATERIALS (lampiran per sesi)
-- ============================================
CREATE TABLE public.private_class_slot_materials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slot_id UUID NOT NULL REFERENCES public.private_class_slots(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  material_type TEXT NOT NULL DEFAULT 'file' CHECK (material_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcsm_slot ON public.private_class_slot_materials(slot_id);
ALTER TABLE public.private_class_slot_materials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage slot materials"
  ON public.private_class_slot_materials FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Slot owner views slot materials"
  ON public.private_class_slot_materials FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_slots s
      JOIN public.member_profiles mp ON mp.id = s.student_id
      WHERE s.id = private_class_slot_materials.slot_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE TRIGGER set_pcsm_updated BEFORE UPDATE ON public.private_class_slot_materials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 3. ASSIGNMENTS (tugas per enrollment)
-- ============================================
CREATE TABLE public.private_class_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  enrollment_id UUID NOT NULL REFERENCES public.private_class_enrollments(id) ON DELETE CASCADE,
  slot_id UUID REFERENCES public.private_class_slots(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  instructions_url TEXT,
  deadline TIMESTAMPTZ,
  max_score INTEGER NOT NULL DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'submitted', 'accepted', 'rejected', 'revision_requested')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pca_enrollment ON public.private_class_assignments(enrollment_id);
CREATE INDEX idx_pca_slot ON public.private_class_assignments(slot_id);
CREATE INDEX idx_pca_status ON public.private_class_assignments(status);
ALTER TABLE public.private_class_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage assignments"
  ON public.private_class_assignments FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own assignments"
  ON public.private_class_assignments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.id = private_class_assignments.enrollment_id
        AND mp.user_id = auth.uid()
    )
  );

-- members can update only the status to 'submitted' (handled by submission insert in app)
CREATE POLICY "Members update assignment status on submit"
  ON public.private_class_assignments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_enrollments e
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE e.id = private_class_assignments.enrollment_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE TRIGGER set_pca_updated BEFORE UPDATE ON public.private_class_assignments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 4. SUBMISSIONS (riwayat pengumpulan)
-- ============================================
CREATE TABLE public.private_class_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.private_class_assignments(id) ON DELETE CASCADE,
  submission_type TEXT NOT NULL DEFAULT 'file' CHECK (submission_type IN ('file', 'link', 'text')),
  file_url TEXT,
  external_url TEXT,
  content TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcs_assignment ON public.private_class_submissions(assignment_id);
ALTER TABLE public.private_class_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage submissions"
  ON public.private_class_submissions FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own submissions"
  ON public.private_class_submissions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_submissions.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

CREATE POLICY "Members insert own submissions"
  ON public.private_class_submissions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_submissions.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

-- ============================================
-- 5. REVIEWS (penilaian admin)
-- ============================================
CREATE TABLE public.private_class_assignment_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES public.private_class_assignments(id) ON DELETE CASCADE,
  submission_id UUID REFERENCES public.private_class_submissions(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('accepted', 'rejected', 'revision_requested')),
  score INTEGER CHECK (score IS NULL OR (score >= 0 AND score <= 100)),
  feedback TEXT,
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pcar_assignment ON public.private_class_assignment_reviews(assignment_id);
ALTER TABLE public.private_class_assignment_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage reviews"
  ON public.private_class_assignment_reviews FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Members view own reviews"
  ON public.private_class_assignment_reviews FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_class_assignments a
      JOIN public.private_class_enrollments e ON e.id = a.enrollment_id
      JOIN public.member_profiles mp ON mp.id = e.member_id
      WHERE a.id = private_class_assignment_reviews.assignment_id
        AND mp.user_id = auth.uid()
    )
  );

-- ============================================
-- 6. PROGRESS HELPER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION public.get_enrollment_progress(_enrollment_id UUID)
RETURNS TABLE(total INTEGER, accepted INTEGER, percent INTEGER)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    COUNT(*)::INTEGER AS total,
    COUNT(*) FILTER (WHERE status = 'accepted')::INTEGER AS accepted,
    CASE WHEN COUNT(*) = 0 THEN 0
         ELSE ROUND((COUNT(*) FILTER (WHERE status = 'accepted'))::NUMERIC * 100 / COUNT(*))::INTEGER
    END AS percent
  FROM public.private_class_assignments
  WHERE enrollment_id = _enrollment_id;
$$;

-- ============================================
-- 7. STORAGE BUCKET
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('private-class-materials', 'private-class-materials', true)
ON CONFLICT (id) DO NOTHING;

-- Public read (URL bisa di-share; akses real dikontrol app + RLS DB)
CREATE POLICY "Private class materials are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'private-class-materials');

-- Admin upload/update/delete apa saja
CREATE POLICY "Admins upload private class materials"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

CREATE POLICY "Admins update private class materials"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

CREATE POLICY "Admins delete private class materials"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'private-class-materials' AND is_admin(auth.uid()));

-- Members upload hanya ke folder submissions/
CREATE POLICY "Members upload to submissions folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'private-class-materials'
    AND (storage.foldername(name))[1] = 'submissions'
  );

-- --------------------------------------------------------
-- MIGRATION: 20260506061044_3f41c0ae-41e2-4091-a275-780f28a88aad.sql
-- --------------------------------------------------------
CREATE TABLE public.affiliate_external_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.affiliate_external_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage affiliate_external_links"
ON public.affiliate_external_links FOR ALL
USING (is_admin(auth.uid()));

CREATE POLICY "Authenticated view active affiliate_external_links"
ON public.affiliate_external_links FOR SELECT
TO authenticated
USING (is_active = true);

CREATE TRIGGER trg_affiliate_external_links_updated_at
BEFORE UPDATE ON public.affiliate_external_links
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- --------------------------------------------------------
-- MIGRATION: 20260517052023_7bb82bdd-57fb-4932-8a71-79736ff91dd9.sql
-- --------------------------------------------------------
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

-- --------------------------------------------------------
-- MIGRATION: 20260519012711_1f1162ee-594d-4866-9666-db68b9db41e2.sql
-- --------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- --------------------------------------------------------
-- MIGRATION: 20260605014428_8b0eb3a1-3aa4-4866-8603-316c498ed1de.sql
-- --------------------------------------------------------
ALTER TYPE public.auto_prompt_segment ADD VALUE IF NOT EXISTS 'image_creator';

-- --------------------------------------------------------
-- MIGRATION: 20260606064321_d1701308-659c-4071-9fbf-74755de15d90.sql
-- --------------------------------------------------------
-- 1. claude_skills table
CREATE TABLE IF NOT EXISTS public.claude_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.prompt_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  skill_content text NOT NULL,
  use_case text,
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'published',
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  image_url text,
  segment text,
  is_auto_generated boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.claude_skills TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.claude_skills TO authenticated;
GRANT ALL ON public.claude_skills TO service_role;

ALTER TABLE public.claude_skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read claude_skills"
  ON public.claude_skills FOR SELECT
  USING (true);

CREATE POLICY "Admin insert claude_skills"
  ON public.claude_skills FOR INSERT TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admin update claude_skills"
  ON public.claude_skills FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admin delete claude_skills"
  ON public.claude_skills FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE TRIGGER trg_claude_skills_updated_at
  BEFORE UPDATE ON public.claude_skills
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. auto_prompt_topics: add content_type
ALTER TABLE public.auto_prompt_topics
  ADD COLUMN IF NOT EXISTS content_type text NOT NULL DEFAULT 'prompt'
  CHECK (content_type IN ('prompt', 'skill'));

-- 3. auto_prompt_logs: add skill_id + content_type
ALTER TABLE public.auto_prompt_logs
  ADD COLUMN IF NOT EXISTS skill_id uuid REFERENCES public.claude_skills(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS content_type text DEFAULT 'prompt';

-- 4. Seed: tandai 1 topik per segmen jadi 'skill' (yang paling lama belum dipakai)
WITH ranked AS (
  SELECT id, segment,
    ROW_NUMBER() OVER (PARTITION BY segment ORDER BY COALESCE(last_used_at, '1970-01-01'), created_at) AS rn
  FROM public.auto_prompt_topics
  WHERE is_active = true
)
UPDATE public.auto_prompt_topics t
SET content_type = 'skill'
FROM ranked r
WHERE t.id = r.id AND r.rn = 1;

-- --------------------------------------------------------
-- MIGRATION: 20260620054515_bcc4ec4d-0aec-422f-bc21-2a6eab5f2889.sql
-- --------------------------------------------------------
CREATE TABLE public.lms_enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.lms_students(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_enrollments TO authenticated;
GRANT ALL ON public.lms_enrollments TO service_role;

ALTER TABLE public.lms_enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage enrollments"
  ON public.lms_enrollments FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Students view own enrollments"
  ON public.lms_enrollments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.lms_students s
    WHERE s.id = lms_enrollments.student_id AND s.user_id = auth.uid()
  ));

-- Replace student view policy on lms_courses to require enrollment
DROP POLICY IF EXISTS "LMS students can view active courses" ON public.lms_courses;

CREATE POLICY "LMS students view enrolled courses"
  ON public.lms_courses FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.lms_students s ON s.id = e.student_id
      WHERE e.course_id = lms_courses.id
        AND s.user_id = auth.uid()
        AND s.is_approved = true
    )
  );

-- Update lms_lessons student view to require enrollment in parent course
DROP POLICY IF EXISTS "LMS students can view active lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "LMS students view lessons" ON public.lms_lessons;

CREATE POLICY "LMS students view enrolled lessons"
  ON public.lms_lessons FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.lms_students s ON s.id = e.student_id
      WHERE e.course_id = lms_lessons.course_id
        AND s.user_id = auth.uid()
        AND s.is_approved = true
    )
  );

-- --------------------------------------------------------
-- MIGRATION: 20260621005301_b0b4e9cd-3010-49cf-82d0-7dd48aeb9d23.sql
-- --------------------------------------------------------
-- Reset LMS access: all access via member area (auth.uid()), drop lms_students entirely.

-- 1. Drop dependent policies that reference lms_students
DROP POLICY IF EXISTS "LMS students view enrolled courses" ON public.lms_courses;
DROP POLICY IF EXISTS "LMS students view enrolled lessons" ON public.lms_lessons;
DROP POLICY IF EXISTS "Admins manage enrollments" ON public.lms_enrollments;
DROP POLICY IF EXISTS "Students view own enrollments" ON public.lms_enrollments;

-- 2. Reset lms_enrollments to new schema (user_id-based)
TRUNCATE TABLE public.lms_enrollments;
ALTER TABLE public.lms_enrollments DROP COLUMN IF EXISTS student_id;
ALTER TABLE public.lms_enrollments ADD COLUMN user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE UNIQUE INDEX lms_enrollments_user_course_uniq ON public.lms_enrollments(user_id, course_id);
CREATE INDEX lms_enrollments_user_idx ON public.lms_enrollments(user_id);

-- 3. New policies on lms_enrollments
CREATE POLICY "Admins manage enrollments" ON public.lms_enrollments
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Users view own enrollments" ON public.lms_enrollments
  FOR SELECT USING (auth.uid() = user_id);

-- 4. New view policies on courses/lessons (enrollment via auth.uid() with approved member)
CREATE POLICY "Members view enrolled courses" ON public.lms_courses
  FOR SELECT USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_courses.id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

CREATE POLICY "Members view enrolled lessons" ON public.lms_lessons
  FOR SELECT USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM public.lms_enrollments e
      JOIN public.member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_lessons.course_id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

-- 5. Drop lms_students table entirely
DROP TABLE IF EXISTS public.lms_students CASCADE;

-- --------------------------------------------------------
-- MIGRATION: 20260622021825_6b507be9-3f04-43cd-8db8-b3f0cabbbb2e.sql
-- --------------------------------------------------------
-- 1. Create lms_modules
CREATE TABLE public.lms_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.lms_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lms_modules TO authenticated;
GRANT ALL ON public.lms_modules TO service_role;

ALTER TABLE public.lms_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can do everything on lms_modules"
  ON public.lms_modules FOR ALL
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Members view enrolled modules"
  ON public.lms_modules FOR SELECT
  USING (
    is_active = true AND EXISTS (
      SELECT 1 FROM lms_enrollments e
      JOIN member_profiles mp ON mp.user_id = e.user_id
      WHERE e.course_id = lms_modules.course_id
        AND e.user_id = auth.uid()
        AND mp.is_approved = true
    )
  );

CREATE TRIGGER lms_modules_updated_at
  BEFORE UPDATE ON public.lms_modules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Alter lms_lessons
ALTER TABLE public.lms_lessons
  ADD COLUMN module_id uuid REFERENCES public.lms_modules(id) ON DELETE CASCADE,
  ADD COLUMN parent_lesson_id uuid REFERENCES public.lms_lessons(id) ON DELETE CASCADE;

CREATE INDEX idx_lms_lessons_module ON public.lms_lessons(module_id);
CREATE INDEX idx_lms_lessons_parent ON public.lms_lessons(parent_lesson_id);
CREATE INDEX idx_lms_modules_course ON public.lms_modules(course_id);

-- 3. Backfill: create default "Modul 1" for each course that has lessons
DO $$
DECLARE
  c RECORD;
  new_module_id uuid;
BEGIN
  FOR c IN
    SELECT DISTINCT course_id
    FROM public.lms_lessons
    WHERE module_id IS NULL
  LOOP
    INSERT INTO public.lms_modules (course_id, title, order_index, is_active)
    VALUES (c.course_id, 'Modul 1', 0, true)
    RETURNING id INTO new_module_id;

    UPDATE public.lms_lessons
    SET module_id = new_module_id
    WHERE course_id = c.course_id AND module_id IS NULL;
  END LOOP;
END $$;

-- --------------------------------------------------------
-- MIGRATION: 20260623123736_e65986f0-0229-46fa-92ea-64a71484fc03.sql
-- --------------------------------------------------------
ALTER TABLE public.lms_courses ADD COLUMN IF NOT EXISTS sale_url text;

DROP POLICY IF EXISTS "Members view enrolled courses" ON public.lms_courses;

CREATE POLICY "Approved members view active courses"
ON public.lms_courses
FOR SELECT
TO authenticated
USING (
  is_active = true AND EXISTS (
    SELECT 1 FROM public.member_profiles mp
    WHERE mp.user_id = auth.uid() AND mp.is_approved = true
  )
);

-- --------------------------------------------------------
-- MIGRATION: 20260702045258_d69400b6-2a82-455b-bfbe-771bf0aa277a.sql
-- --------------------------------------------------------
CREATE TABLE public.member_html_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL DEFAULT 'Untitled Page',
  html_content text NOT NULL DEFAULT '<!DOCTYPE html><html><head><meta charset="utf-8"><title>New Page</title></head><body><h1>Hello World</h1></body></html>',
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9][a-z0-9-]{2,60}$'),
  CONSTRAINT html_size CHECK (length(html_content) <= 524288)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_html_pages TO authenticated;
GRANT SELECT ON public.member_html_pages TO anon;
GRANT ALL ON public.member_html_pages TO service_role;

ALTER TABLE public.member_html_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their own pages"
  ON public.member_html_pages FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view published pages"
  ON public.member_html_pages FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Admins can view all pages"
  ON public.member_html_pages FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all pages"
  ON public.member_html_pages FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE INDEX idx_member_html_pages_user ON public.member_html_pages(user_id);
CREATE INDEX idx_member_html_pages_slug ON public.member_html_pages(slug) WHERE is_published = true;

CREATE TRIGGER update_member_html_pages_updated_at
  BEFORE UPDATE ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Tier-based limit enforcement
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  max_allowed := CASE user_tier
    WHEN 'free' THEN 1
    WHEN 'premium' THEN 5
    WHEN 'vip' THEN 999999
  END;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_html_page_limit
  BEFORE INSERT ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.enforce_html_page_limit();

-- Auto-set published_at
CREATE OR REPLACE FUNCTION public.set_published_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_published = true AND (OLD.is_published = false OR OLD.published_at IS NULL) THEN
    NEW.published_at := now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_set_published_at
  BEFORE UPDATE ON public.member_html_pages
  FOR EACH ROW EXECUTE FUNCTION public.set_published_at();

-- --------------------------------------------------------
-- MIGRATION: 20260704124720_4ef7fbfe-a739-4348-b3a6-a3f83e2e3c03.sql
-- --------------------------------------------------------
-- Table for admin-configurable tier limits for HTML pages
CREATE TABLE public.html_page_tier_limits (
  tier member_tier PRIMARY KEY,
  max_pages integer,  -- NULL = unlimited
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.html_page_tier_limits TO authenticated, anon;
GRANT ALL ON public.html_page_tier_limits TO service_role;

ALTER TABLE public.html_page_tier_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read tier limits"
  ON public.html_page_tier_limits FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage tier limits"
  ON public.html_page_tier_limits FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Seed defaults
INSERT INTO public.html_page_tier_limits (tier, max_pages) VALUES
  ('free', 1),
  ('premium', 5),
  ('vip', NULL)
ON CONFLICT (tier) DO NOTHING;

-- Update trigger to use dynamic limits
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  SELECT max_pages INTO max_allowed FROM public.html_page_tier_limits WHERE tier = user_tier;

  -- NULL = unlimited
  IF max_allowed IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$function$;

-- --------------------------------------------------------
-- MIGRATION: 20260706044849_bba01f30-dce8-4342-bfab-39737a40c607.sql
-- --------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.prompt_access_tier AS ENUM ('public','free','premium','vip');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.prompts
  ADD COLUMN IF NOT EXISTS access_tier public.prompt_access_tier NOT NULL DEFAULT 'public';

CREATE INDEX IF NOT EXISTS idx_prompts_access_tier ON public.prompts(access_tier);

-- --------------------------------------------------------
-- MIGRATION: 20260707163443_185da031-9b34-4bf5-a50d-bfa4bf66489c.sql
-- --------------------------------------------------------
ALTER TABLE public.tutorials ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.custom_gpts ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.free_apps ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';
ALTER TABLE public.other_resources ADD COLUMN IF NOT EXISTS access_tier prompt_access_tier NOT NULL DEFAULT 'public';

-- --------------------------------------------------------
-- MIGRATION: 20260713224656_dd103bdf-b2a1-41ea-b80b-566732d61359.sql
-- --------------------------------------------------------
-- 1) Kolom langganan di member_profiles
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS subscription_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS subscription_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS subscription_status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS auto_downgraded_at timestamptz,
  ADD COLUMN IF NOT EXISTS previous_tier member_tier;

-- 2) subscription_plans
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tier member_tier NOT NULL CHECK (tier IN ('premium','vip')),
  duration_months integer NOT NULL CHECK (duration_months > 0),
  price numeric(12,2) NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  label text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tier, duration_months)
);

GRANT SELECT ON public.subscription_plans TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_plans TO authenticated;
GRANT ALL ON public.subscription_plans TO service_role;

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "plans public read active"
  ON public.subscription_plans FOR SELECT
  USING (is_active = true OR public.is_admin(auth.uid()));

CREATE POLICY "plans admin manage"
  ON public.subscription_plans FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_subscription_plans_updated
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) subscription_transactions
CREATE TABLE IF NOT EXISTS public.subscription_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  tier member_tier NOT NULL CHECK (tier IN ('premium','vip')),
  duration_months integer NOT NULL CHECK (duration_months > 0),
  amount numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'IDR',
  payment_method text NOT NULL DEFAULT 'manual_transfer',
  payment_reference text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','rejected','refunded')),
  starts_at timestamptz,
  expires_at timestamptz,
  notes text,
  created_by uuid,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_transactions TO authenticated;
GRANT ALL ON public.subscription_transactions TO service_role;

ALTER TABLE public.subscription_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tx member read own"
  ON public.subscription_transactions FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

CREATE POLICY "tx admin manage"
  ON public.subscription_transactions FOR ALL
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

CREATE TRIGGER trg_subscription_tx_updated
  BEFORE UPDATE ON public.subscription_transactions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4) Trigger: saat status jadi 'paid', extend membership member
CREATE OR REPLACE FUNCTION public.apply_paid_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_start timestamptz;
  new_expires timestamptz;
  current_expires timestamptz;
  current_tier member_tier;
BEGIN
  IF NEW.status <> 'paid' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'paid' THEN
    RETURN NEW;
  END IF;

  SELECT tier, subscription_expires_at
    INTO current_tier, current_expires
    FROM public.member_profiles WHERE id = NEW.member_id;

  -- Kalau tier sama dan masih aktif, extend dari expires lama; kalau tidak, mulai dari now/starts_at
  IF current_tier = NEW.tier AND current_expires IS NOT NULL AND current_expires > now() THEN
    base_start := current_expires;
  ELSE
    base_start := COALESCE(NEW.starts_at, now());
  END IF;

  new_expires := base_start + (NEW.duration_months || ' months')::interval;

  UPDATE public.member_profiles
    SET tier = NEW.tier,
        subscription_started_at = COALESCE(subscription_started_at, base_start),
        subscription_expires_at = new_expires,
        subscription_status = 'active',
        is_approved = true
    WHERE id = NEW.member_id;

  NEW.starts_at := base_start;
  NEW.expires_at := new_expires;
  NEW.paid_at := COALESCE(NEW.paid_at, now());
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_apply_paid_subscription
  BEFORE INSERT OR UPDATE ON public.subscription_transactions
  FOR EACH ROW EXECUTE FUNCTION public.apply_paid_subscription();

-- 5) Function: expire subscriptions
CREATE OR REPLACE FUNCTION public.expire_subscriptions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer;
BEGIN
  WITH updated AS (
    UPDATE public.member_profiles
      SET previous_tier = tier,
          tier = 'free',
          subscription_status = 'expired',
          auto_downgraded_at = now()
      WHERE tier IN ('premium','vip')
        AND subscription_expires_at IS NOT NULL
        AND subscription_expires_at < now()
        AND subscription_status = 'active'
      RETURNING 1
  )
  SELECT count(*) INTO affected FROM updated;
  RETURN affected;
END;
$$;

-- 6) Cron per jam
CREATE EXTENSION IF NOT EXISTS pg_cron;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'expire-subscriptions-hourly') THEN
    PERFORM cron.schedule('expire-subscriptions-hourly', '0 * * * *', $cron$SELECT public.expire_subscriptions();$cron$);
  END IF;
END $$;

-- 7) Seed default plans
INSERT INTO public.subscription_plans (tier, duration_months, price, display_order, label) VALUES
  ('premium', 1, 0, 1, '1 Bulan'),
  ('premium', 3, 0, 2, '3 Bulan'),
  ('premium', 6, 0, 3, '6 Bulan'),
  ('premium', 12, 0, 4, '1 Tahun'),
  ('vip', 1, 0, 1, '1 Bulan'),
  ('vip', 3, 0, 2, '3 Bulan'),
  ('vip', 6, 0, 3, '6 Bulan'),
  ('vip', 12, 0, 4, '1 Tahun')
ON CONFLICT (tier, duration_months) DO NOTHING;

-- --------------------------------------------------------
-- MIGRATION: 20260716064706_6574120f-9de7-4c13-924d-b842b6e1e417.sql
-- --------------------------------------------------------
-- Allow admins to insert/delete HTML pages (they already can select/update)
CREATE POLICY "Admins can insert pages" ON public.member_html_pages
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can delete pages" ON public.member_html_pages
  FOR DELETE USING (public.is_admin(auth.uid()));

-- Update limit trigger to skip enforcement for admins
CREATE OR REPLACE FUNCTION public.enforce_html_page_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  user_tier member_tier;
  current_count integer;
  max_allowed integer;
BEGIN
  -- Admins bypass all limits and don't need a member profile
  IF public.is_admin(NEW.user_id) THEN
    RETURN NEW;
  END IF;

  SELECT tier INTO user_tier FROM public.member_profiles
    WHERE user_id = NEW.user_id AND is_approved = true LIMIT 1;

  IF user_tier IS NULL THEN
    RAISE EXCEPTION 'Member profile not found or not approved';
  END IF;

  SELECT max_pages INTO max_allowed FROM public.html_page_tier_limits WHERE tier = user_tier;

  IF max_allowed IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COUNT(*) INTO current_count FROM public.member_html_pages WHERE user_id = NEW.user_id;

  IF current_count >= max_allowed THEN
    RAISE EXCEPTION 'Page limit reached for your tier (%). Upgrade to create more pages.', user_tier;
  END IF;

  RETURN NEW;
END;
$function$;

-- --------------------------------------------------------
-- MIGRATION: 20260810083725_69f227a1-93f1-44e6-9495-e87108184691.sql
-- --------------------------------------------------------
-- 1. access_mode
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS access_mode text NOT NULL DEFAULT 'subscription';

ALTER TABLE public.member_profiles
  DROP CONSTRAINT IF EXISTS member_profiles_access_mode_check;
ALTER TABLE public.member_profiles
  ADD CONSTRAINT member_profiles_access_mode_check
  CHECK (access_mode IN ('subscription','permanent'));

ALTER TABLE public.member_profiles
  DROP CONSTRAINT IF EXISTS member_profiles_permanent_requires_active_paid;
ALTER TABLE public.member_profiles
  ADD CONSTRAINT member_profiles_permanent_requires_active_paid
  CHECK (
    access_mode <> 'permanent'
    OR (tier IN ('premium','vip') AND subscription_status = 'active')
  ) NOT VALID;

-- 2. legacy grace audit
CREATE TABLE IF NOT EXISTS public.subscription_legacy_grants (
  member_id uuid PRIMARY KEY REFERENCES public.member_profiles(id) ON DELETE CASCADE,
  tier public.member_tier NOT NULL,
  granted_expires_at timestamptz NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.subscription_legacy_grants TO service_role;
ALTER TABLE public.subscription_legacy_grants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins manage legacy grants" ON public.subscription_legacy_grants;
CREATE POLICY "Admins manage legacy grants" ON public.subscription_legacy_grants
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

INSERT INTO public.subscription_legacy_grants (member_id, tier, granted_expires_at, note)
SELECT id, tier, '2026-11-08 23:59:59+07'::timestamptz,
       'Legacy paid account without expiry; single fixed grace deadline'
FROM public.member_profiles
WHERE tier IN ('premium','vip') AND subscription_expires_at IS NULL
ON CONFLICT (member_id) DO NOTHING;

UPDATE public.member_profiles p
SET subscription_expires_at = g.granted_expires_at,
    subscription_status = 'active',
    access_mode = 'subscription'
FROM public.subscription_legacy_grants g
WHERE g.member_id = p.id AND p.subscription_expires_at IS NULL;

-- 3. effective tier helper (server-side, instant expiry)
CREATE OR REPLACE FUNCTION public.effective_member_tier(_user_id uuid)
RETURNS public.member_tier
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT CASE
    WHEN p.tier = 'free' THEN 'free'::public.member_tier
    WHEN p.subscription_status = 'revoked' THEN 'free'::public.member_tier
    WHEN p.access_mode = 'permanent' AND p.subscription_status = 'active' THEN p.tier
    WHEN p.subscription_status IN ('active','cancelled')
         AND p.subscription_expires_at IS NOT NULL
         AND p.subscription_expires_at > now() THEN p.tier
    ELSE 'free'::public.member_tier
  END
  FROM public.member_profiles p
  WHERE p.user_id = _user_id
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.evaluate_resource_access(p_required_tier public.prompt_access_tier)
RETURNS TABLE(granted boolean, reason text, effective_level text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_level public.member_tier;
BEGIN
  IF p_required_tier = 'public' THEN
    RETURN QUERY SELECT true, 'granted', 'public';
    RETURN;
  END IF;

  IF v_uid IS NULL THEN
    RETURN QUERY SELECT false, 'need_login', 'public';
    RETURN;
  END IF;

  IF public.is_admin(v_uid) THEN
    RETURN QUERY SELECT true, 'granted', 'vip';
    RETURN;
  END IF;

  v_level := public.effective_member_tier(v_uid);
  IF v_level IS NULL THEN
    RETURN QUERY SELECT false, 'profile_missing', 'public';
    RETURN;
  END IF;

  IF public.tier_gte(v_level, p_required_tier::text::public.member_tier) THEN
    RETURN QUERY SELECT true, 'granted', v_level::text;
  ELSE
    RETURN QUERY SELECT false, 'need_upgrade', v_level::text;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.effective_member_tier(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.effective_member_tier(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.evaluate_resource_access(public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.evaluate_resource_access(public.prompt_access_tier) TO anon, authenticated, service_role;

-- 4. self-service profile RPC
CREATE OR REPLACE FUNCTION public.update_my_profile(p_full_name text, p_whatsapp text)
RETURNS TABLE(full_name text, whatsapp text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_name text;
  v_wa text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'UNAUTHENTICATED';
  END IF;

  v_name := btrim(coalesce(p_full_name, ''));
  IF v_name = '' THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME: nama tidak boleh kosong';
  END IF;
  IF length(v_name) > 100 THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME: maksimal 100 karakter';
  END IF;

  v_wa := nullif(regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'), '');
  IF v_wa IS NOT NULL AND (length(v_wa) < 8 OR length(v_wa) > 20) THEN
    RAISE EXCEPTION 'INVALID_WHATSAPP: panjang nomor tidak valid';
  END IF;

  RETURN QUERY
  UPDATE public.member_profiles p
     SET full_name = v_name,
         whatsapp = v_wa
   WHERE p.user_id = v_uid
  RETURNING p.full_name, p.whatsapp;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_my_profile(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_my_profile(text, text) TO authenticated;

-- 5. admin RPCs
CREATE OR REPLACE FUNCTION public.admin_set_member_subscription(
  p_member_id uuid,
  p_tier public.member_tier,
  p_expires_at timestamptz
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  IF p_tier = 'free' THEN
    UPDATE public.member_profiles
       SET previous_tier = tier,
           tier = 'free',
           access_mode = 'subscription',
           subscription_status = 'cancelled',
           subscription_expires_at = now()
     WHERE id = p_member_id;
  ELSE
    IF p_expires_at IS NULL OR p_expires_at <= now() THEN
      RAISE EXCEPTION 'INVALID_EXPIRY';
    END IF;
    UPDATE public.member_profiles
       SET tier = p_tier,
           access_mode = 'subscription',
           subscription_status = 'active',
           subscription_started_at = coalesce(subscription_started_at, now()),
           subscription_expires_at = p_expires_at
     WHERE id = p_member_id;
  END IF;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_member_permanent(
  p_member_id uuid,
  p_tier public.member_tier
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF p_tier NOT IN ('premium','vip') THEN
    RAISE EXCEPTION 'INVALID_TIER';
  END IF;

  UPDATE public.member_profiles
     SET tier = p_tier,
         access_mode = 'permanent',
         subscription_status = 'active',
         subscription_started_at = coalesce(subscription_started_at, now())
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_revoke_member_subscription(p_member_id uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  UPDATE public.member_profiles
     SET previous_tier = tier,
         tier = 'free',
         access_mode = 'subscription',
         subscription_status = 'revoked',
         subscription_expires_at = now()
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_member_contact(
  p_member_id uuid,
  p_full_name text,
  p_whatsapp text
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_name text;
  v_wa text;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  v_name := btrim(coalesce(p_full_name, ''));
  IF v_name = '' OR length(v_name) > 100 THEN
    RAISE EXCEPTION 'INVALID_FULL_NAME';
  END IF;
  v_wa := nullif(regexp_replace(coalesce(p_whatsapp, ''), '[^0-9]', '', 'g'), '');

  UPDATE public.member_profiles
     SET full_name = v_name, whatsapp = v_wa
   WHERE id = p_member_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_member_approved(
  p_member_id uuid,
  p_is_approved boolean
)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  UPDATE public.member_profiles SET is_approved = p_is_approved WHERE id = p_member_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'MEMBER_NOT_FOUND';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_member_subscription(uuid, public.member_tier, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_member_permanent(uuid, public.member_tier) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_revoke_member_subscription(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_update_member_contact(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_member_approved(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_set_member_subscription(uuid, public.member_tier, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_member_permanent(uuid, public.member_tier) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_revoke_member_subscription(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_update_member_contact(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_member_approved(uuid, boolean) TO authenticated;

-- 6. signup trigger keeps creating a Free profile, now with whatsapp
CREATE OR REPLACE FUNCTION public.handle_new_member()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.member_profiles (user_id, full_name, whatsapp)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), NEW.email),
    NULLIF(regexp_replace(COALESCE(NEW.raw_user_meta_data->>'whatsapp',''), '[^0-9]', '', 'g'), '')
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- 7. paid transactions always land on subscription mode
CREATE OR REPLACE FUNCTION public.apply_paid_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_start timestamptz;
  new_expires timestamptz;
  current_expires timestamptz;
  current_tier member_tier;
BEGIN
  IF NEW.status <> 'paid' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'paid' THEN
    RETURN NEW;
  END IF;

  SELECT tier, subscription_expires_at
    INTO current_tier, current_expires
    FROM public.member_profiles WHERE id = NEW.member_id;

  IF current_tier = NEW.tier AND current_expires IS NOT NULL AND current_expires > now() THEN
    base_start := current_expires;
  ELSE
    base_start := COALESCE(NEW.starts_at, now());
  END IF;

  new_expires := base_start + (NEW.duration_months || ' months')::interval;

  UPDATE public.member_profiles
    SET tier = NEW.tier,
        access_mode = 'subscription',
        subscription_started_at = COALESCE(subscription_started_at, base_start),
        subscription_expires_at = new_expires,
        subscription_status = 'active',
        is_approved = true
    WHERE id = NEW.member_id;

  NEW.starts_at := base_start;
  NEW.expires_at := new_expires;
  NEW.paid_at := COALESCE(NEW.paid_at, now());
  RETURN NEW;
END;
$$;

-- 8. cron never downgrades permanent accounts
CREATE OR REPLACE FUNCTION public.expire_subscriptions()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer;
BEGIN
  WITH updated AS (
    UPDATE public.member_profiles
      SET previous_tier = tier,
          tier = 'free',
          subscription_status = 'expired',
          auto_downgraded_at = now()
      WHERE tier IN ('premium','vip')
        AND access_mode = 'subscription'
        AND subscription_expires_at IS NOT NULL
        AND subscription_expires_at < now()
        AND subscription_status = 'active'
      RETURNING 1
  )
  SELECT count(*) INTO affected FROM updated;
  RETURN affected;
END;
$$;

-- --------------------------------------------------------
-- MIGRATION: 20260810083911_f0bf032d-4202-4e5e-9f77-2944220283f7.sql
-- --------------------------------------------------------
DROP POLICY IF EXISTS "Users can update own profile" ON public.member_profiles;
DROP POLICY IF EXISTS "Anyone can insert own member profile" ON public.member_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.member_profiles;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.member_profiles FROM anon, authenticated;
REVOKE SELECT ON public.member_profiles FROM anon;
GRANT SELECT ON public.member_profiles TO authenticated;
GRANT ALL ON public.member_profiles TO service_role;

-- --------------------------------------------------------
-- MIGRATION: 20260810084006_98d2a51e-d947-4bb3-a310-d89848305173.sql
-- --------------------------------------------------------
-- 1. payload table (no direct client grants)
CREATE TABLE IF NOT EXISTS public.prompt_payloads (
  prompt_id uuid PRIMARY KEY REFERENCES public.prompts(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '',
  sections jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.prompt_payloads TO service_role;
ALTER TABLE public.prompt_payloads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "No direct client access to prompt payloads" ON public.prompt_payloads;
CREATE POLICY "Admins can read prompt payloads" ON public.prompt_payloads
  FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- 2. backfill
INSERT INTO public.prompt_payloads (prompt_id, content, sections)
SELECT id, COALESCE(content, ''), sections FROM public.prompts
ON CONFLICT (prompt_id) DO UPDATE
  SET content = EXCLUDED.content, sections = EXCLUDED.sections, updated_at = now();

-- 3. catalog view (metadata allowlist only)
DROP VIEW IF EXISTS public.prompt_catalog;
CREATE VIEW public.prompt_catalog
WITH (security_barrier = true) AS
SELECT
  p.id,
  p.category_id,
  p.title,
  p.description,
  p.image_url,
  p.tags,
  p.status,
  p.order_index,
  p.is_active,
  p.preview_url,
  p.preview_type,
  p.access_tier,
  p.is_auto_generated,
  p.created_at,
  p.updated_at
FROM public.prompts p
WHERE p.is_active = true AND p.status = 'published';

ALTER VIEW public.prompt_catalog OWNER TO postgres;
GRANT SELECT ON public.prompt_catalog TO anon, authenticated;

-- 4. read RPC
CREATE OR REPLACE FUNCTION public.get_prompt_access(p_prompt_id uuid)
RETURNS TABLE(granted boolean, reason text, content text, sections jsonb)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_tier public.prompt_access_tier;
  v_eval record;
BEGIN
  SELECT p.access_tier INTO v_tier
  FROM public.prompts p
  WHERE p.id = p_prompt_id AND p.is_active = true AND p.status = 'published';

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_found', NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  SELECT * INTO v_eval FROM public.evaluate_resource_access(v_tier);

  IF NOT v_eval.granted THEN
    RETURN QUERY SELECT false, v_eval.reason, NULL::text, NULL::jsonb;
    RETURN;
  END IF;

  RETURN QUERY
  SELECT true, 'granted', pp.content, pp.sections
  FROM public.prompt_payloads pp
  WHERE pp.prompt_id = p_prompt_id;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'not_available', NULL::text, NULL::jsonb;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.get_prompt_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_prompt_access(uuid) TO anon, authenticated, service_role;

-- 5. admin write RPCs (metadata + payload in one transaction)
CREATE OR REPLACE FUNCTION public.admin_upsert_prompt(
  p_id uuid,
  p_title text,
  p_content text,
  p_sections jsonb,
  p_category_id uuid,
  p_description text,
  p_image_url text,
  p_tags text[],
  p_status text,
  p_order_index integer,
  p_is_active boolean,
  p_preview_url text,
  p_preview_type text,
  p_access_tier public.prompt_access_tier
)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_id uuid;
  v_title text := btrim(coalesce(p_title, ''));
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  IF v_title = '' OR length(v_title) > 300 THEN
    RAISE EXCEPTION 'INVALID_TITLE';
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO public.prompts (
      title, content, sections, category_id, description, image_url, tags,
      status, order_index, is_active, preview_url, preview_type, access_tier
    ) VALUES (
      v_title, coalesce(p_content,''), p_sections, p_category_id, p_description, p_image_url,
      coalesce(p_tags, '{}'::text[]), coalesce(p_status,'published'), coalesce(p_order_index,0),
      coalesce(p_is_active,true), p_preview_url, coalesce(p_preview_type,'none'),
      coalesce(p_access_tier,'public')
    )
    RETURNING id INTO v_id;
  ELSE
    UPDATE public.prompts SET
      title = v_title,
      category_id = p_category_id,
      description = p_description,
      image_url = p_image_url,
      tags = coalesce(p_tags, '{}'::text[]),
      status = coalesce(p_status, status),
      order_index = coalesce(p_order_index, order_index),
      is_active = coalesce(p_is_active, is_active),
      preview_url = p_preview_url,
      preview_type = coalesce(p_preview_type, preview_type),
      access_tier = coalesce(p_access_tier, access_tier),
      updated_at = now()
    WHERE id = p_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      RAISE EXCEPTION 'PROMPT_NOT_FOUND';
    END IF;
  END IF;

  INSERT INTO public.prompt_payloads (prompt_id, content, sections)
  VALUES (v_id, coalesce(p_content,''), p_sections)
  ON CONFLICT (prompt_id) DO UPDATE
    SET content = EXCLUDED.content, sections = EXCLUDED.sections, updated_at = now();

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_delete_prompt(p_id uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  DELETE FROM public.prompts WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'PROMPT_NOT_FOUND';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_prompts()
RETURNS TABLE(
  id uuid, category_id uuid, title text, description text, image_url text,
  tags text[], status text, order_index integer, is_active boolean,
  preview_url text, preview_type text, access_tier public.prompt_access_tier,
  is_auto_generated boolean, created_at timestamptz, updated_at timestamptz,
  content text, sections jsonb
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
  RETURN QUERY
  SELECT p.id, p.category_id, p.title, p.description, p.image_url, p.tags, p.status,
         p.order_index, p.is_active, p.preview_url, p.preview_type, p.access_tier,
         p.is_auto_generated, p.created_at, p.updated_at,
         coalesce(pp.content, p.content), coalesce(pp.sections, p.sections)
  FROM public.prompts p
  LEFT JOIN public.prompt_payloads pp ON pp.prompt_id = p.id
  ORDER BY p.order_index, p.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_delete_prompt(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_list_prompts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_prompts() TO authenticated;

-- --------------------------------------------------------
-- MIGRATION: 20260811024354_e6bb8247-9792-40c9-8850-0f8fb1c9893b.sql
-- --------------------------------------------------------
-- MVP2 final: revoke direct base-table access; catalog view is read-only metadata
REVOKE ALL ON public.prompts FROM anon, authenticated;
REVOKE ALL ON public.prompt_payloads FROM anon, authenticated;
GRANT ALL ON public.prompts TO service_role;
GRANT ALL ON public.prompt_payloads TO service_role;

REVOKE ALL ON public.prompt_catalog FROM anon, authenticated;
GRANT SELECT ON public.prompt_catalog TO anon, authenticated;
GRANT SELECT ON public.prompt_catalog TO service_role;

REVOKE EXECUTE ON FUNCTION public.get_prompt_access(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_prompt_access(uuid) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_list_prompts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_prompts() TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_delete_prompt(uuid) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_upsert_prompt(uuid, text, text, jsonb, uuid, text, text, text[], text, integer, boolean, text, text, public.prompt_access_tier) TO authenticated;

-- --------------------------------------------------------
-- MIGRATION: 20260812025014_360ec894-7d0e-4499-89e2-a3d72c6b9f86.sql
-- --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_list_members_with_email()
RETURNS TABLE(
  member_id uuid,
  user_id uuid,
  full_name text,
  email text,
  whatsapp text,
  tier public.member_tier,
  access_mode text,
  subscription_status text,
  subscription_started_at timestamp with time zone,
  subscription_expires_at timestamp with time zone,
  is_approved boolean
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;

  RETURN QUERY
  SELECT p.id, p.user_id, p.full_name, u.email::text, p.whatsapp, p.tier,
         p.access_mode, p.subscription_status, p.subscription_started_at,
         p.subscription_expires_at, p.is_approved
  FROM public.member_profiles p
  LEFT JOIN auth.users u ON u.id = p.user_id
  ORDER BY p.full_name NULLS LAST;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_members_with_email() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_members_with_email() FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_list_members_with_email() TO authenticated;

-- ========================================================
-- HELPER FUNCTION FOR BULK DATA RESTORE
-- ========================================================
CREATE OR REPLACE FUNCTION public.import_table_data(p_table text, p_rows jsonb)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_count int;
BEGIN
  SET LOCAL session_replication_role = 'replica';
  EXECUTE format('INSERT INTO %I SELECT * FROM jsonb_populate_recordset(null::%I, $1) ON CONFLICT DO NOTHING', p_table, p_table)
  USING p_rows;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.import_table_data(text, jsonb) TO service_role, anon, authenticated;

