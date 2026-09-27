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

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.user_roles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO service_role;

GRANT SELECT ON public.profiles_config TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles_config TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles_config TO service_role;

GRANT SELECT ON public.free_resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.free_resources TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.free_resources TO service_role;

GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO service_role;

GRANT SELECT ON public.workshop_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshop_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workshop_items TO service_role;

GRANT SELECT ON public.tools TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tools TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tools TO service_role;

GRANT SELECT ON public.section_passwords TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.section_passwords TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.section_passwords TO service_role;

GRANT SELECT ON public.analytics_views TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_views TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_views TO service_role;

GRANT SELECT ON public.analytics_clicks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_clicks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_clicks TO service_role;

GRANT SELECT ON public.analytics_time_spent TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_time_spent TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_time_spent TO service_role;

