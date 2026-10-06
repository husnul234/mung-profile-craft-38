-- Add new fields for comprehensive portfolio details
ALTER TABLE portfolios
ADD COLUMN slug text,
ADD COLUMN content text,
ADD COLUMN gallery text[] DEFAULT '{}'::text[],
ADD COLUMN client_name text,
ADD COLUMN role text,
ADD COLUMN timeline text;

-- Create a function to auto-generate slug if not provided, for existing records
UPDATE portfolios SET slug = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g')) WHERE slug IS NULL;

-- Ensure slug is unique
ALTER TABLE portfolios ADD CONSTRAINT portfolios_slug_key UNIQUE (slug);
