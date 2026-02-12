-- Create canteen_orders table if not exists
CREATE TABLE IF NOT EXISTS public.canteen_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  student_phone TEXT,
  canteen_name TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount INTEGER NOT NULL,
  payment_id TEXT NOT NULL,
  status TEXT DEFAULT 'paid',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.canteen_orders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can create orders" ON public.canteen_orders;
DROP POLICY IF EXISTS "Users can view own orders" ON public.canteen_orders;
DROP POLICY IF EXISTS "Anyone can view orders" ON public.canteen_orders;

-- Allow authenticated users to insert orders
CREATE POLICY "Authenticated users can create orders" ON public.canteen_orders
  FOR INSERT TO authenticated WITH CHECK (true);

-- Allow authenticated users to view all orders (for live board)
CREATE POLICY "Authenticated users can view orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_canteen_orders_created ON public.canteen_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canteen_orders_payment ON public.canteen_orders(payment_id);

-- Check if table has data
SELECT COUNT(*) as total_orders FROM public.canteen_orders;
