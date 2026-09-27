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

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.content_blocks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_blocks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_blocks TO service_role;

GRANT SELECT ON public.layout_preferences TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.layout_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.layout_preferences TO service_role;

