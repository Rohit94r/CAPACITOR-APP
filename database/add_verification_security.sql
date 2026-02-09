-- Add college verification fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS college_email TEXT,
ADD COLUMN IF NOT EXISTS college_id TEXT,
ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE;

-- Add index for faster verification lookups
CREATE INDEX IF NOT EXISTS idx_profiles_verified ON public.profiles(is_verified);
CREATE INDEX IF NOT EXISTS idx_profiles_college_email ON public.profiles(college_email);

-- Update RLS policies to check verification for community access
DROP POLICY IF EXISTS "Users can view community posts" ON public.community_posts;
CREATE POLICY "Verified users can view community posts" ON public.community_posts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

DROP POLICY IF EXISTS "Users can create community posts" ON public.community_posts;
CREATE POLICY "Verified users can create community posts" ON public.community_posts
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

DROP POLICY IF EXISTS "Users can update own posts" ON public.community_posts;
CREATE POLICY "Verified users can update own posts" ON public.community_posts
    FOR UPDATE USING (
        user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

-- Add constraint to ensure college email domain
ALTER TABLE public.profiles 
ADD CONSTRAINT valid_college_email CHECK (
    college_email IS NULL OR 
    college_email LIKE '%@atharvacoe.ac.in'
);

-- Add comment tracking table if not exists
CREATE TABLE IF NOT EXISTS public.community_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    user_name TEXT,
    comment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Verified users can view comments" ON public.community_comments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

CREATE POLICY "Verified users can create comments" ON public.community_comments
    FOR INSERT WITH CHECK (
        user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

-- Add likes tracking table if not exists
CREATE TABLE IF NOT EXISTS public.community_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

ALTER TABLE public.community_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Verified users can view likes" ON public.community_likes
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

CREATE POLICY "Verified users can manage own likes" ON public.community_likes
    FOR ALL USING (
        user_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_verified = TRUE
        )
    );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_community_comments_post ON public.community_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_community_likes_post ON public.community_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_community_likes_user ON public.community_likes(user_id);
