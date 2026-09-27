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

-- Added automatic grants as per Supabase October 30 Data API changes
GRANT SELECT ON public.service_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_items TO service_role;

