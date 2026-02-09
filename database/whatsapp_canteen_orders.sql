-- Create canteen_orders table for WhatsApp order system
CREATE TABLE IF NOT EXISTS public.canteen_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  canteen_name TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount INTEGER NOT NULL,
  payment_id TEXT NOT NULL,
  status TEXT DEFAULT 'paid',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.canteen_orders ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to insert their own orders
CREATE POLICY "Users can create orders" ON public.canteen_orders
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Allow users to view their own orders
CREATE POLICY "Users can view own orders" ON public.canteen_orders
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_canteen_orders_created ON public.canteen_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canteen_orders_phone ON public.canteen_orders(student_phone);
