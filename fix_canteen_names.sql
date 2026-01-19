-- Fix canteen names to match frontend expectations
-- Update the canteen name from 'Bistro Canteen' to 'East Asia Bistro'

UPDATE canteens 
SET name = 'East Asia Bistro',
    description = 'Modern Asian bistro with continental and fast food options'
WHERE name = 'Bistro Canteen';

-- Ensure both canteens exist with correct names
INSERT INTO canteens (name, description, contact_number, location, operating_hours) 
VALUES 
  ('Atharva Canteen', 'Main college canteen serving traditional Indian meals', '8459262203', 'Ground Floor, Main Building', '{"breakfast": "7:00-10:00", "lunch": "12:00-15:00", "dinner": "18:00-21:00"}'::jsonb),
  ('East Asia Bistro', 'Modern Asian bistro with continental and fast food options', '8459262203', 'First Floor, Student Center', '{"breakfast": "8:00-11:00", "lunch": "12:00-16:00", "dinner": "17:00-22:00"}'::jsonb)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  contact_number = EXCLUDED.contact_number,
  location = EXCLUDED.location,
  operating_hours = EXCLUDED.operating_hours;

-- Add unique constraint on canteen name if it doesn't exist
ALTER TABLE canteens ADD CONSTRAINT unique_canteen_name UNIQUE (name);