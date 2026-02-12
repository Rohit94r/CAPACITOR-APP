-- Drop existing table
DROP TABLE IF EXISTS public.canteen_orders CASCADE;

-- Create canteen_orders table with correct structure
CREATE TABLE public.canteen_orders (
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

-- Allow authenticated users to insert and view orders
CREATE POLICY "Authenticated users can insert orders" ON public.canteen_orders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can view orders" ON public.canteen_orders
  FOR SELECT TO authenticated USING (true);

-- Create indexes
CREATE INDEX idx_canteen_orders_created ON public.canteen_orders(created_at DESC);
CREATE INDEX idx_canteen_orders_payment ON public.canteen_orders(payment_id);

-- Verify table structure
SELECT column_name, data_type FROM information_schema.columns 
WHERE table_name = 'canteen_orders' AND table_schema = 'public';
