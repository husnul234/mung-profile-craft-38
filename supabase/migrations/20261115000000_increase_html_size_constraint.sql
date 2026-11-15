-- Migration: Increase html_size check constraint on member_html_pages from 512KB to 10MB
ALTER TABLE public.member_html_pages 
  DROP CONSTRAINT IF EXISTS html_size;

ALTER TABLE public.member_html_pages 
  ADD CONSTRAINT html_size CHECK (length(html_content) <= 10485760);
