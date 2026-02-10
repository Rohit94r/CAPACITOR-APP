-- Disable RLS temporarily to see if that's the issue
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Re-enable and set simple policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'profiles' AND schemaname = 'public') LOOP
        EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON public.profiles';
    END LOOP;
END $$;

-- Create simple policies
CREATE POLICY "Enable read for authenticated users" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Enable insert for authenticated users" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable update for authenticated users" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);
