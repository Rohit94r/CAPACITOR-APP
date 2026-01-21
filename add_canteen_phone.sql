-- Add phone number field to canteens table
ALTER TABLE public.canteens 
ADD COLUMN IF NOT EXISTS phone TEXT;

-- Add comment for documentation
COMMENT ON COLUMN public.canteens.phone IS 'Contact phone number for canteen';

-- Sample data update (optional - add phone numbers to existing canteens)
UPDATE public.canteens SET phone = '+91-9876543210' WHERE name = 'Main Canteen';
UPDATE public.canteens SET phone = '+91-9876543211' WHERE name = 'Food Court';
UPDATE public.canteens SET phone = '+91-9876543212' WHERE name = 'Snack Corner';

-- Verify the column was added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'canteens' AND column_name = 'phone';

COMMIT;