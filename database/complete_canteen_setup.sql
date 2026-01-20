-- Complete Canteen Setup Script
-- Run this script to fix canteen names and add sample data

-- 1. Ensure canteens table has proper structure
ALTER TABLE canteens ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE canteens ADD COLUMN IF NOT EXISTS contact_number VARCHAR(15);
ALTER TABLE canteens ADD COLUMN IF NOT EXISTS operating_hours JSONB;
ALTER TABLE canteens ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE canteens ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. Add unique constraint on canteen name
ALTER TABLE canteens DROP CONSTRAINT IF EXISTS unique_canteen_name;
ALTER TABLE canteens ADD CONSTRAINT unique_canteen_name UNIQUE (name);

-- 3. Update/Insert canteens with correct names
INSERT INTO canteens (name, description, contact_number, location, operating_hours, is_active) 
VALUES 
  ('Atharva Canteen', 'Main college canteen serving traditional Indian meals', '8459262203', 'Ground Floor, Main Building', '{"breakfast": "7:00-10:00", "lunch": "12:00-15:00", "dinner": "18:00-21:00"}'::jsonb, true),
  ('East Asia Bistro', 'Modern Asian bistro with continental and fast food options', '8459262203', 'First Floor, Student Center', '{"breakfast": "8:00-11:00", "lunch": "12:00-16:00", "dinner": "17:00-22:00"}'::jsonb, true)
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  contact_number = EXCLUDED.contact_number,
  location = EXCLUDED.location,
  operating_hours = EXCLUDED.operating_hours,
  is_active = EXCLUDED.is_active;

-- 4. Ensure canteen_items table has proper structure
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS preparation_time INTEGER DEFAULT 15;
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'main';
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS spice_level VARCHAR(20) CHECK (spice_level IN ('mild', 'medium', 'spicy', 'very_spicy'));
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS calories INTEGER;
ALTER TABLE canteen_items ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;

-- 5. Get canteen IDs for sample data
DO $$
DECLARE
    atharva_id UUID;
    bistro_id UUID;
BEGIN
    -- Get canteen IDs
    SELECT id INTO atharva_id FROM canteens WHERE name = 'Atharva Canteen';
    SELECT id INTO bistro_id FROM canteens WHERE name = 'East Asia Bistro';
    
    -- Clear existing items to avoid duplicates
    DELETE FROM canteen_items WHERE canteen_id IN (atharva_id, bistro_id);
    
    -- Insert sample items for Atharva Canteen
    INSERT INTO canteen_items (canteen_id, name, description, price, is_veg, meal_type, category, preparation_time, spice_level, calories, is_special, available, display_order) VALUES
    -- Breakfast items
    (atharva_id, 'Poha', 'Traditional flattened rice with onions and spices', 25.00, true, 'breakfast', 'main', 10, 'mild', 180, false, true, 1),
    (atharva_id, 'Upma', 'Semolina breakfast with vegetables', 30.00, true, 'breakfast', 'main', 12, 'mild', 200, false, true, 2),
    (atharva_id, 'Misal Pav', 'Spicy sprouts curry with bread', 40.00, true, 'breakfast', 'main', 15, 'spicy', 250, true, true, 3),
    (atharva_id, 'Tea', 'Hot Indian chai', 10.00, true, 'breakfast', 'beverages', 3, null, 50, false, true, 4),
    
    -- Lunch items
    (atharva_id, 'Dal Rice', 'Lentil curry with steamed rice', 60.00, true, 'lunch', 'main', 20, 'mild', 350, false, true, 5),
    (atharva_id, 'Rajma Chawal', 'Kidney bean curry with rice', 70.00, true, 'lunch', 'main', 25, 'medium', 400, false, true, 6),
    (atharva_id, 'Chicken Curry', 'Spicy chicken curry with rice', 120.00, false, 'lunch', 'main', 30, 'spicy', 450, false, true, 7),
    (atharva_id, 'Veg Thali', 'Complete vegetarian meal plate', 80.00, true, 'lunch', 'thali', 20, 'medium', 500, true, true, 8),
    
    -- Dinner items
    (atharva_id, 'Roti Sabzi', 'Indian bread with vegetable curry', 50.00, true, 'dinner', 'main', 18, 'medium', 300, false, true, 9),
    (atharva_id, 'Biryani', 'Aromatic rice with spices and vegetables', 90.00, true, 'dinner', 'main', 35, 'medium', 450, false, true, 10);
    
    -- Insert sample items for East Asia Bistro
    INSERT INTO canteen_items (canteen_id, name, description, price, is_veg, meal_type, category, preparation_time, spice_level, calories, is_special, available, display_order) VALUES
    -- Breakfast items
    (bistro_id, 'Pancakes', 'Fluffy pancakes with maple syrup', 80.00, true, 'breakfast', 'main', 15, null, 320, false, true, 1),
    (bistro_id, 'French Toast', 'Golden bread slices with honey', 70.00, true, 'breakfast', 'main', 12, null, 280, false, true, 2),
    (bistro_id, 'Coffee', 'Fresh brewed coffee', 25.00, true, 'breakfast', 'beverages', 5, null, 20, false, true, 3),
    (bistro_id, 'Croissant', 'Buttery French pastry', 60.00, true, 'breakfast', 'snacks', 8, null, 250, false, true, 4),
    
    -- Lunch items
    (bistro_id, 'Chicken Burger', 'Grilled chicken burger with fries', 150.00, false, 'lunch', 'main', 20, 'mild', 550, false, true, 5),
    (bistro_id, 'Veg Pizza', 'Margherita pizza with fresh vegetables', 180.00, true, 'lunch', 'main', 25, null, 480, true, true, 6),
    (bistro_id, 'Pasta Alfredo', 'Creamy white sauce pasta', 140.00, true, 'lunch', 'main', 18, null, 420, false, true, 7),
    (bistro_id, 'Asian Noodles', 'Stir-fried noodles with vegetables', 120.00, true, 'lunch', 'main', 15, 'medium', 380, false, true, 8),
    
    -- Dinner items
    (bistro_id, 'Grilled Sandwich', 'Multi-layer grilled sandwich', 90.00, true, 'dinner', 'main', 12, null, 350, false, true, 9),
    (bistro_id, 'Fried Rice', 'Asian style fried rice with vegetables', 100.00, true, 'dinner', 'main', 20, 'mild', 320, false, true, 10),
    (bistro_id, 'Chocolate Shake', 'Rich chocolate milkshake', 80.00, true, 'dinner', 'beverages', 8, null, 280, false, true, 11);
    
END $$;

-- 6. Create inventory entries for all items
INSERT INTO canteen_inventory (canteen_id, item_id, stock_quantity, low_stock_threshold)
SELECT 
    ci.canteen_id,
    ci.id,
    50 as stock_quantity,
    10 as low_stock_threshold
FROM canteen_items ci
WHERE NOT EXISTS (
    SELECT 1 FROM canteen_inventory inv 
    WHERE inv.item_id = ci.id
);

-- 7. Verify the setup
SELECT 
    c.name as canteen_name,
    COUNT(ci.id) as item_count,
    COUNT(CASE WHEN ci.meal_type = 'breakfast' THEN 1 END) as breakfast_items,
    COUNT(CASE WHEN ci.meal_type = 'lunch' THEN 1 END) as lunch_items,
    COUNT(CASE WHEN ci.meal_type = 'dinner' THEN 1 END) as dinner_items
FROM canteens c
LEFT JOIN canteen_items ci ON c.id = ci.canteen_id
WHERE c.is_active = true
GROUP BY c.id, c.name
ORDER BY c.name;