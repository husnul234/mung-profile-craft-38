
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
