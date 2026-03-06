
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
