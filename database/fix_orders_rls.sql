-- Drop all existing policies
DROP POLICY IF EXISTS "Authenticated users can insert orders" ON public.canteen_orders;
DROP POLICY IF EXISTS "Users can view own orders" ON public.canteen_orders;
DROP POLICY IF EXISTS "Owners can view all orders" ON public.canteen_orders;

-- Allow authenticated users to insert orders
CREATE POLICY "Anyone can insert orders" ON public.canteen_orders
  FOR INSERT TO authenticated WITH CHECK (true);

-- Users can view their own orders
CREATE POLICY "Users view own orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Allow viewing all orders (for live page)
CREATE POLICY "Anyone can view all orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (true);
