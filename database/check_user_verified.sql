-- Check if your user is verified
SELECT id, name, is_verified, college_email, college_id 
FROM public.profiles 
WHERE is_verified = true;

-- If empty, check all users
SELECT id, name, is_verified, college_email, college_id 
FROM public.profiles;
