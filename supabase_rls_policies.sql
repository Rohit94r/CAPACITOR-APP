-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE canteens ENABLE ROW LEVEL SECURITY;
ALTER TABLE canteen_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE canteen_menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE roommate_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE roommates_admin ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Community posts policies
CREATE POLICY "Anyone can view community posts" ON community_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create posts" ON community_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own posts" ON community_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own posts" ON community_posts FOR DELETE USING (auth.uid() = user_id);

-- Post likes policies
CREATE POLICY "Anyone can view post likes" ON post_likes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can like posts" ON post_likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own likes" ON post_likes FOR DELETE USING (auth.uid() = user_id);

-- Post comments policies
CREATE POLICY "Anyone can view post comments" ON post_comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can comment" ON post_comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own comments" ON post_comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own comments" ON post_comments FOR DELETE USING (auth.uid() = user_id);

-- Canteens policies
CREATE POLICY "Anyone can view canteens" ON canteens FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create canteens" ON canteens FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their canteens" ON canteens FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their canteens" ON canteens FOR DELETE USING (auth.uid() = owner_id);

-- Canteen items policies
CREATE POLICY "Anyone can view canteen items" ON canteen_items FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create items" ON canteen_items FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their items" ON canteen_items FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their items" ON canteen_items FOR DELETE USING (auth.uid() = owner_id);

-- Canteen menu policies
CREATE POLICY "Anyone can view canteen menu" ON canteen_menu FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create menu items" ON canteen_menu FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their menu items" ON canteen_menu FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their menu items" ON canteen_menu FOR DELETE USING (auth.uid() = owner_id);

-- Orders policies
CREATE POLICY "Users can view their own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Authenticated users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own orders" ON orders FOR UPDATE USING (auth.uid() = user_id);

-- Rooms policies
CREATE POLICY "Anyone can view rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create rooms" ON rooms FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their rooms" ON rooms FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their rooms" ON rooms FOR DELETE USING (auth.uid() = owner_id);

-- Roommate posts policies
CREATE POLICY "Anyone can view roommate posts" ON roommate_posts FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create roommate posts" ON roommate_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own roommate posts" ON roommate_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own roommate posts" ON roommate_posts FOR DELETE USING (auth.uid() = user_id);

-- Roommates admin policies
CREATE POLICY "Anyone can view roommates" ON roommates_admin FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create roommate listings" ON roommates_admin FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their roommate listings" ON roommates_admin FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their roommate listings" ON roommates_admin FOR DELETE USING (auth.uid() = owner_id);

-- Services policies
CREATE POLICY "Anyone can view services" ON services FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create services" ON services FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their services" ON services FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their services" ON services FOR DELETE USING (auth.uid() = owner_id);

-- Events policies
CREATE POLICY "Anyone can view events" ON events FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create events" ON events FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their events" ON events FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete their events" ON events FOR DELETE USING (auth.uid() = owner_id);

-- Storage policies for buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('service-images', 'service-images', true) ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can view images" ON storage.objects FOR SELECT USING (bucket_id = 'service-images');
CREATE POLICY "Authenticated users can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'service-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update their own images" ON storage.objects FOR UPDATE USING (bucket_id = 'service-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own images" ON storage.objects FOR DELETE USING (bucket_id = 'service-images' AND auth.uid()::text = (storage.foldername(name))[1]);