#!/bin/bash

# Canteen Setup Script
# This script applies the necessary database changes for the canteen system

echo "🍽️ Setting up Roomezes Canteen System..."

# Check if Supabase CLI is available
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Please install it first:"
    echo "npm install -g supabase"
    exit 1
fi

# Apply the complete canteen setup
echo "📝 Applying canteen database setup..."
supabase db reset --local

echo "📊 Running canteen setup script..."
supabase db push --local

echo "✅ Canteen system setup complete!"
echo ""
echo "🎯 What's been set up:"
echo "   • Atharva Canteen with traditional Indian meals"
echo "   • East Asia Bistro with continental options"
echo "   • Sample menu items for both canteens"
echo "   • Inventory tracking system"
echo "   • Admin management interface"
echo ""
echo "🚀 You can now:"
echo "   1. View canteens at: http://localhost:3000/canteen"
echo "   2. Manage items at: http://localhost:3000/admin/canteen"
echo "   3. Add your own menu items through the admin panel"