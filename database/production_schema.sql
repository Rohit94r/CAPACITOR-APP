-- Production-ready schema updates for Roomezes platform

-- 1. Add owner_id to services table if missing
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES public.profiles(id);

-- 2. Add all laundry and service fields
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS location_url TEXT,
ADD COLUMN IF NOT EXISTS time_morning BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS time_afternoon BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS time_evening BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS start_time TIME,
ADD COLUMN IF NOT EXISTS end_time TIME,
ADD COLUMN IF NOT EXISTS pricing_details JSONB,
ADD COLUMN IF NOT EXISTS images TEXT[],
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 3. Add room filtering and property fields
ALTER TABLE public.rooms 
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS property_type TEXT CHECK (property_type IN ('1RK', '1BHK', '2BHK', '3BHK')) DEFAULT '1RK',
ADD COLUMN IF NOT EXISTS gender_preference TEXT CHECK (gender_preference IN ('male', 'female', 'any')) DEFAULT 'any',
ADD COLUMN IF NOT EXISTS images TEXT[],
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS map_link TEXT;

-- 4. Create roommates_admin table with proper validation
CREATE TABLE IF NOT EXISTS public.roommates_admin (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(trim(name)) >= 2),
    gender TEXT CHECK (gender IN ('male', 'female', 'any')) DEFAULT 'any',
    budget INTEGER CHECK (budget > 0),
    location TEXT,
    preferences TEXT,
    contact TEXT NOT NULL CHECK (contact ~ '^[0-9]{10}$'),
    image_url TEXT,
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    owner_id UUID REFERENCES public.profiles(id)
);

-- 5. Add RLS policies
ALTER TABLE public.roommates_admin ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available roommates" ON public.roommates_admin
    FOR SELECT USING (available = TRUE);

CREATE POLICY "Owners can manage own roommate listings" ON public.roommates_admin
    FOR ALL USING (auth.uid() = owner_id);

-- 6. Add validation constraints to existing tables
ALTER TABLE public.services 
ADD CONSTRAINT valid_phone CHECK (phone IS NULL OR phone ~ '^[0-9]{10}$'),
ADD CONSTRAINT valid_price CHECK (price >= 0);

ALTER TABLE public.rooms 
ADD CONSTRAINT valid_rent CHECK (rent > 0),
ADD CONSTRAINT valid_distance CHECK (distance_km IS NULL OR distance_km >= 0);

-- 7. Create performance indexes
CREATE INDEX IF NOT EXISTS idx_services_type_available ON public.services(service_type, available);
CREATE INDEX IF NOT EXISTS idx_services_phone ON public.services(phone) WHERE phone IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rooms_property_available ON public.rooms(property_type, available);
CREATE INDEX IF NOT EXISTS idx_rooms_rent ON public.rooms(rent);
CREATE INDEX IF NOT EXISTS idx_rooms_distance ON public.rooms(distance_km) WHERE distance_km IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_roommates_gender_budget ON public.roommates_admin(gender, budget) WHERE available = TRUE;
CREATE INDEX IF NOT EXISTS idx_roommates_location ON public.roommates_admin USING gin(to_tsvector('english', location)) WHERE available = TRUE;

-- 8. Add helpful functions for filtering
CREATE OR REPLACE FUNCTION public.search_rooms(
    min_rent INTEGER DEFAULT NULL,
    max_rent INTEGER DEFAULT NULL,
    max_distance DECIMAL DEFAULT NULL,
    search_location TEXT DEFAULT NULL,
    prop_type TEXT DEFAULT NULL,
    furnish_type TEXT DEFAULT NULL,
    gender_pref TEXT DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    description TEXT,
    rent INTEGER,
    distance_km DECIMAL,
    property_type TEXT,
    furnishing TEXT,
    gender_preference TEXT,
    available BOOLEAN,
    images TEXT[],
    image_url TEXT,
    contact TEXT,
    map_link TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        r.id, r.title, r.description, r.rent, r.distance_km,
        r.property_type, r.furnishing, r.gender_preference, r.available,
        r.images, r.image_url, r.contact, r.map_link
    FROM public.rooms r
    WHERE 
        (min_rent IS NULL OR r.rent >= min_rent) AND
        (max_rent IS NULL OR r.rent <= max_rent) AND
        (max_distance IS NULL OR r.distance_km IS NULL OR r.distance_km <= max_distance) AND
        (search_location IS NULL OR 
         r.title ILIKE '%' || search_location || '%' OR 
         r.description ILIKE '%' || search_location || '%') AND
        (prop_type IS NULL OR r.property_type = prop_type) AND
        (furnish_type IS NULL OR r.furnishing = furnish_type) AND
        (gender_pref IS NULL OR r.gender_preference = gender_pref OR r.gender_preference = 'any')
    ORDER BY r.created_at DESC;
END;
$$;

-- 9. Grant necessary permissions
GRANT EXECUTE ON FUNCTION public.search_rooms TO authenticated;
GRANT SELECT ON public.roommates_admin TO authenticated;
GRANT INSERT ON public.roommates_admin TO authenticated;