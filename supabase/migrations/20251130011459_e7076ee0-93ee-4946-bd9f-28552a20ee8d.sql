-- Add position column to content_blocks table for slot-based positioning
ALTER TABLE public.content_blocks
ADD COLUMN position text DEFAULT 'middle' CHECK (position IN ('header', 'priority', 'after_priority', 'tools', 'services', 'products', 'contact', 'footer', 'middle'));