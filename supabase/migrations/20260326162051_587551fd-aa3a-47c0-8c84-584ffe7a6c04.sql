ALTER TABLE free_apps ADD COLUMN pricing_type text NOT NULL DEFAULT 'free';
ALTER TABLE free_apps ADD COLUMN price numeric NULL;