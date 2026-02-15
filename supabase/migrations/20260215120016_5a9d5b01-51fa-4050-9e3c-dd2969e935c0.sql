
-- 1. Change type column from enum to text
ALTER TABLE public.promo_materials 
ALTER COLUMN type TYPE text USING type::text;

-- 2. Drop the enum type (no longer needed)
DROP TYPE IF EXISTS public.material_type;

-- 3. Add foreign key constraint for product_id -> products(id) on delete cascade
ALTER TABLE public.promo_materials
DROP CONSTRAINT IF EXISTS promo_materials_product_id_fkey;

ALTER TABLE public.promo_materials
ADD CONSTRAINT promo_materials_product_id_fkey 
FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;

-- 4. Update RLS on promo_materials: all logged-in members can see all active materials (locked or not)
DROP POLICY IF EXISTS "Members can view accessible materials" ON public.promo_materials;

CREATE POLICY "Members can view all active materials"
ON public.promo_materials
FOR SELECT
USING (
  (is_active = true AND auth.uid() IS NOT NULL)
  OR is_admin(auth.uid())
);

-- 5. promo_material_files RLS stays the same (tier-gated via join)
