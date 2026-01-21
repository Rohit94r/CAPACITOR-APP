-- Create printing_shop table for notices
CREATE TABLE IF NOT EXISTS public.printing_shop (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add RLS policy
ALTER TABLE public.printing_shop ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access on printing_shop" ON public.printing_shop
    FOR SELECT USING (true);

-- Allow admin write access
CREATE POLICY "Allow admin write access on printing_shop" ON public.printing_shop
    FOR ALL USING (true);

-- Add comment
COMMENT ON TABLE public.printing_shop IS 'Notices for printing services that admins can manage';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_printing_shop_created_at ON public.printing_shop(created_at DESC);

COMMIT;