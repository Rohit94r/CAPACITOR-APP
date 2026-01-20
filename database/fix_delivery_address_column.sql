-- Database Migration Script for Printing Services
-- Run this in your Supabase SQL Editor or database console

-- 1. Add delivery_address column to orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS customer_mobile TEXT;

-- 2. Add comments for documentation
COMMENT ON COLUMN public.orders.delivery_address IS 'Campus delivery address for printing and other delivery services';
COMMENT ON COLUMN public.orders.customer_name IS 'Customer name for order delivery';
COMMENT ON COLUMN public.orders.customer_mobile IS 'Customer mobile number for delivery contact';

-- 3. Create index for better performance
CREATE INDEX IF NOT EXISTS idx_orders_delivery_address ON public.orders(delivery_address);

-- 4. Verify the columns were added (optional check)
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'orders' AND column_name IN ('delivery_address', 'customer_name', 'customer_mobile');

-- 5. Update RLS policies if needed (uncomment if you have RLS enabled)
-- ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

COMMIT;