-- Create function to update verification (bypasses RLS)
CREATE OR REPLACE FUNCTION public.update_user_verification(
  p_user_id UUID,
  p_name TEXT,
  p_college_email TEXT,
  p_college_id TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET 
    name = p_name,
    college_email = p_college_email,
    college_id = p_college_id,
    is_verified = true
  WHERE id = p_user_id;
  
  RETURN FOUND;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.update_user_verification TO anon, authenticated;
