@echo off
echo 🍽️ Setting up Roomezes Canteen System...

REM Check if we're in the right directory
if not exist "frontend" (
    echo ❌ Please run this script from the Roomezess root directory
    pause
    exit /b 1
)

echo 📝 The following SQL scripts are ready to run:
echo    • complete_canteen_setup.sql - Complete database setup
echo    • fix_canteen_names.sql - Quick name fixes only
echo.
echo 🔧 To apply these changes:
echo    1. Open your Supabase dashboard
echo    2. Go to SQL Editor
echo    3. Copy and paste the content from complete_canteen_setup.sql
echo    4. Run the script
echo.
echo 📊 Or if you have Supabase CLI installed locally:
echo    supabase db reset --local
echo    supabase db push --local
echo.
echo ✅ After running the SQL script, your canteen system will have:
echo    • Atharva Canteen with traditional Indian meals
echo    • East Asia Bistro with continental options  
echo    • Sample menu items for both canteens
echo    • Inventory tracking system
echo    • Admin management interface
echo.
echo 🚀 Then you can:
echo    1. View canteens at: http://localhost:3000/canteen
echo    2. Manage items at: http://localhost:3000/admin/canteen
echo.
pause