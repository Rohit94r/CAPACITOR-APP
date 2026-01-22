-- Add customer details to canteen_orders table
-- Run this in your Supabase SQL Editor

ALTER TABLE public.canteen_orders 
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS mobile TEXT,
ADD COLUMN IF NOT EXISTS delivery_address TEXT;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_canteen_orders_mobile ON public.canteen_orders(mobile);
CREATE INDEX IF NOT EXISTS idx_canteen_orders_customer_name ON public.canteen_orders(customer_name);

-- Add comments for documentation
COMMENT ON COLUMN public.canteen_orders.customer_name IS 'Customer full name for delivery';
COMMENT ON COLUMN public.canteen_orders.mobile IS 'Customer mobile number for WhatsApp notifications';
COMMENT ON COLUMN public.canteen_orders.delivery_address IS 'Campus delivery address';

COMMIT;