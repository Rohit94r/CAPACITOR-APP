# Database Schema Update Instructions

## Apply the new schema changes

1. **Run the SQL migration script:**
   - Open your Supabase dashboard
   - Go to SQL Editor
   - Copy and paste the contents of `update_schema_for_features.sql`
   - Execute the script

2. **Verify the changes:**
   - Check that the `services` table has the new columns:
     - `phone`, `address`, `location_url`
     - `time_morning`, `time_afternoon`, `time_evening`
     - `start_time`, `end_time`
     - `pricing_details`, `images`, `image_url`
   
   - Check that the `rooms` table has the new columns:
     - `description`, `property_type`, `gender_preference`
     - `images`, `image_url`, `map_link`
   
   - Verify that the `roommates_admin` table was created

3. **Test the features:**
   - Admin can add laundry services with time availability and mobile numbers
   - Mobile numbers are clickable (tel: links) on user side
   - Location button works (opens Google Maps if URL exists, shows address otherwise)
   - Admin can add/edit/delete laundry entries
   - Room filtering works with all new filter options
   - Admin must select property type when adding/editing rooms

## New Features Added:

### 1️⃣ ADMIN SIDE – LAUNDRY SECTION
✅ Time availability fields (morning, afternoon, evening OR start time – end time)
✅ Mobile number input with validation
✅ Mobile number clickable on user side (tel: links)
✅ Location button (Google Maps or address display)
✅ Admin can add/edit/delete laundry entries
✅ Mobile number and time fields validation

### 2️⃣ ROOMS / PROPERTIES SECTION
✅ Full filter system:
  - Price range (min – max)
  - Distance
  - Location search
  - Property type (1RK, 1BHK, 2BHK, 3BHK)
  - Furnishing type
  - Gender preference
✅ Admin side: property type selection required
✅ Filters work with real-time updates
✅ Results count display

## Files Modified:
- `frontend/src/app/laundry/page.tsx` - Enhanced laundry display
- `frontend/src/app/rooms/page.tsx` - Added comprehensive filtering
- `frontend/src/app/admin/page.tsx` - Updated admin forms
- `frontend/src/lib/supabaseAPI.ts` - Updated API functions
- `frontend/src/app/api/admin/add-room/route.ts` - Added new room fields
- `frontend/src/app/api/admin/add-laundry/route.ts` - Updated laundry API
- `update_schema_for_features.sql` - Database schema updates