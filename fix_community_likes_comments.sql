-- Create tables for community post likes and comments
-- Run this in your Supabase SQL Editor

-- 1. Create post_likes table
CREATE TABLE IF NOT EXISTS public.post_likes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, user_id)
);

-- 2. Create post_comments table  
CREATE TABLE IF NOT EXISTS public.post_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    comment TEXT NOT NULL,
    user_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Add title column to community_posts if not exists
ALTER TABLE public.community_posts 
ADD COLUMN IF NOT EXISTS title TEXT;

-- 4. Enable RLS on new tables
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

-- 5. Create RLS policies for post_likes
CREATE POLICY "Anyone can view post likes" ON public.post_likes
    FOR SELECT USING (TRUE);

CREATE POLICY "Users can manage their own likes" ON public.post_likes
    FOR ALL USING (auth.uid()::text = user_id);

-- 6. Create RLS policies for post_comments  
CREATE POLICY "Anyone can view post comments" ON public.post_comments
    FOR SELECT USING (TRUE);

CREATE POLICY "Users can create comments" ON public.post_comments
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own comments" ON public.post_comments
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete their own comments" ON public.post_comments
    FOR DELETE USING (auth.uid()::text = user_id);

-- 7. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_post_likes_post_id ON public.post_likes(post_id);
CREATE INDEX IF NOT EXISTS idx_post_likes_user_id ON public.post_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_created_at ON public.post_comments(created_at);

-- 8. Add comments for documentation
COMMENT ON TABLE public.post_likes IS 'Stores user likes for community posts';
COMMENT ON TABLE public.post_comments IS 'Stores user comments on community posts';
COMMENT ON COLUMN public.community_posts.title IS 'Optional title for community posts';

COMMIT;