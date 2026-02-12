-- Add role column if not exists
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'student';

-- Find user ID from auth.users
SELECT id, email FROM auth.users WHERE email = 'hotelat94@gmail.com';

-- Update role (replace USER_ID with the ID from above query)
-- UPDATE profiles SET role = 'owner' WHERE id = 'USER_ID_HERE';

-- Or update by matching with auth.users
UPDATE profiles 
SET role = 'owner' 
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'hotelat94@gmail.com'
);

-- Verify
SELECT p.id, u.email, p.name, p.role 
FROM profiles p 
JOIN auth.users u ON p.id = u.id 
WHERE u.email = 'hotelat94@gmail.com';
