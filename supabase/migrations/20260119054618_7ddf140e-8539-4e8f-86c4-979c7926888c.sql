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