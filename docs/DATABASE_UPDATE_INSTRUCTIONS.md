# Database Update Instructions

## To enable multiple photos for rooms, you need to run the following SQL in your Supabase dashboard:

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Run the following SQL commands:

```sql
-- Update rooms table to support multiple images and additional fields
ALTER TABLE public.rooms 
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT, -- Keep for backward compatibility
ADD COLUMN IF NOT EXISTS images TEXT[], -- New field for multiple images
ADD COLUMN IF NOT EXISTS map_link TEXT,
ADD COLUMN IF NOT EXISTS room_type TEXT CHECK (room_type IN ('single', 'double', 'triple', 'shared')),
ADD COLUMN IF NOT EXISTS furnishing TEXT CHECK (furnishing IN ('unfurnished', 'semi-furnished', 'fully-furnished')),
ADD COLUMN IF NOT EXISTS available BOOLEAN DEFAULT TRUE;

-- Update roommate_posts table to support additional fields
ALTER TABLE public.roommate_posts 
ADD COLUMN IF NOT EXISTS name TEXT,
ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'any')),
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS available BOOLEAN DEFAULT TRUE;
```

## What's Changed:

### Rooms:
- ✅ Multiple photo support (`images` array field)
- ✅ Enhanced photo gallery with modal view
- ✅ Thumbnail navigation in gallery
- ✅ Photo counter indicator
- ✅ Improved admin form for multiple uploads
- ✅ Backward compatibility with single `image_url`

### Features Added:
1. **Multiple Photo Upload**: Admin can now select multiple photos when adding rooms
2. **Photo Gallery**: Users can click on room photos to open a full-screen gallery
3. **Photo Navigation**: Arrow buttons and thumbnail strip for easy navigation
4. **Photo Counter**: Shows "📷 3" to indicate number of photos available
5. **Improved UI**: Better photo display with hover effects and transitions

### Admin Panel Updates:
- Multiple file selection in room form
- Individual photo removal before upload
- Photo count display in room listings
- All photos uploaded to Supabase storage

After running the SQL, restart your development server and test the new functionality!