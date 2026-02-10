-- VERIFICATION SCRIPT
-- Run this in Supabase SQL Editor to verify all tables exist

-- Check if all required tables exist
SELECT 
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profiles') 
    THEN '✅ profiles table exists'
    ELSE '❌ profiles table missing'
  END as profiles_check,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'canteen_orders') 
    THEN '✅ canteen_orders table exists'
    ELSE '❌ canteen_orders table missing'
  END as canteen_orders_check,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'post_likes') 
    THEN '✅ post_likes table exists'
    ELSE '❌ post_likes table missing - RUN post_likes_comments.sql'
  END as post_likes_check,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'post_comments') 
    THEN '✅ post_comments table exists'
    ELSE '❌ post_comments table missing - RUN post_likes_comments.sql'
  END as post_comments_check,
  
  CASE 
    WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'community_posts') 
    THEN '✅ community_posts table exists'
    ELSE '❌ community_posts table missing'
  END as community_posts_check;

-- Check if profiles has verification columns
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'profiles' AND column_name = 'is_verified'
    ) 
    THEN '✅ profiles.is_verified exists'
    ELSE '❌ profiles.is_verified missing - RUN add_verification_security.sql'
  END as is_verified_check,
  
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'profiles' AND column_name = 'college_email'
    ) 
    THEN '✅ profiles.college_email exists'
    ELSE '❌ profiles.college_email missing - RUN add_verification_security.sql'
  END as college_email_check,
  
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'profiles' AND column_name = 'college_id'
    ) 
    THEN '✅ profiles.college_id exists'
    ELSE '❌ profiles.college_id missing - RUN add_verification_security.sql'
  END as college_id_check;

-- Count records in each table
SELECT 
  (SELECT COUNT(*) FROM profiles) as total_users,
  (SELECT COUNT(*) FROM canteen_orders) as total_orders,
  (SELECT COUNT(*) FROM post_likes) as total_likes,
  (SELECT COUNT(*) FROM post_comments) as total_comments,
  (SELECT COUNT(*) FROM community_posts) as total_posts;

-- Check RLS is enabled
SELECT 
  schemaname,
  tablename,
  CASE 
    WHEN rowsecurity THEN '✅ RLS Enabled'
    ELSE '❌ RLS Disabled'
  END as rls_status
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'canteen_orders', 'post_likes', 'post_comments', 'community_posts')
ORDER BY tablename;
