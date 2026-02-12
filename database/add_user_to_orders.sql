-- Add user_id column to canteen_orders
ALTER TABLE public.canteen_orders ADD COLUMN IF NOT EXISTS user_id UUID;

-- Create index for user_id
CREATE INDEX IF NOT EXISTS idx_canteen_orders_user ON public.canteen_orders(user_id);

-- Update RLS policy to filter by user
DROP POLICY IF EXISTS "Authenticated users can view orders" ON public.canteen_orders;

CREATE POLICY "Users can view own orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Owners can view all orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('owner', 'admin')
    )
  );
