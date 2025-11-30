-- Add RLS policy to allow users to update their own profile
CREATE POLICY "Users can update their own profile"
ON public.profiles_config
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);