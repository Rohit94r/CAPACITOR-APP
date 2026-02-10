-- Ensure is_verified column exists and has proper default
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'profiles' AND column_name = 'is_verified'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;
    END IF;
END $$;

-- Update any NULL values to FALSE
UPDATE public.profiles SET is_verified = FALSE WHERE is_verified IS NULL;

-- Check current verification status
SELECT id, name, is_verified, college_email, college_id FROM public.profiles;
