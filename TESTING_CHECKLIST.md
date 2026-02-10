# TESTING CHECKLIST

## Before Testing
- [ ] Run all SQL files in Supabase
- [ ] Verify .env.local has all variables
- [ ] Start dev server: `npm run dev`

## 1. Authentication Flow
- [ ] Visit http://localhost:3000
- [ ] Click Login
- [ ] Register new account with OTP
- [ ] Login successful
- [ ] Check Profile button appears in nav

## 2. Profile Page
- [ ] Click Profile button
- [ ] See email (read-only)
- [ ] See name and phone
- [ ] Click Edit Profile
- [ ] Change name
- [ ] Click Save
- [ ] Verify name updated
- [ ] See Logout button
- [ ] Past Orders section visible (empty for new user)

## 3. Community Verification (ONE TIME)
- [ ] Go to /community
- [ ] See verification form
- [ ] Enter: Name, College ID, College Email (@atharvacoe.ac.in)
- [ ] Click Send OTP
- [ ] Check email for OTP
- [ ] Enter OTP
- [ ] Click Verify OTP
- [ ] Verification successful
- [ ] See community posts

## 4. Community - Likes Persist
- [ ] Like a post (heart turns red)
- [ ] Refresh page (F5)
- [ ] Like should still be red
- [ ] Unlike post
- [ ] Refresh page
- [ ] Like should be white

## 5. Community - Comments Persist
- [ ] Add comment to a post
- [ ] Click Send
- [ ] Comment appears
- [ ] Refresh page (F5)
- [ ] Comment still visible
- [ ] Add another comment
- [ ] Both comments visible

## 6. Community - No Re-verification
- [ ] Logout from profile
- [ ] Login again
- [ ] Go to /community
- [ ] Should NOT ask for verification
- [ ] Posts visible immediately
- [ ] Likes/comments still there

## 7. Events Page
- [ ] Go to /events
- [ ] Check event cards show:
  - Event title
  - Date (formatted properly)
  - Time (startTime - endTime)
  - Location
  - Map link (if available)
  - Register button

## 8. Canteen Order
- [ ] Go to /canteen
- [ ] Select items
- [ ] Add to cart
- [ ] Click Proceed to Pay
- [ ] Complete Razorpay payment (test mode)
- [ ] See success message: "Order placed. Please collect after 5 minutes."
- [ ] NO WhatsApp redirect

## 9. Profile - Past Orders
- [ ] Go to /profile
- [ ] Scroll to Past Orders
- [ ] See order just placed
- [ ] Check shows:
  - Canteen name
  - Date/time
  - Items with quantity
  - Total amount
  - Payment ID

## 10. Canteen Live Orders
- [ ] Open new tab: http://localhost:3000/canteen/live
- [ ] See order from step 8
- [ ] Check shows:
  - Order number
  - Time
  - Items
  - Amount PAID
  - "⏱️ Collect after 5 minutes"
- [ ] Wait 5 minutes
- [ ] Message changes to "✅ Go & Collect"

## 11. Navigation
- [ ] Desktop: Profile button visible (no Logout)
- [ ] Mobile: Open menu → Profile button visible
- [ ] Admin user: See Admin Dashboard button
- [ ] Regular user: No Admin button

## 12. Logout
- [ ] Go to /profile
- [ ] Click Logout button
- [ ] Redirected to home
- [ ] Profile button changes to Login
- [ ] Try accessing /community → Redirected to login

## 13. Cross-Browser Test
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Mobile Chrome
- [ ] Mobile Safari

## 14. Database Verification
Check Supabase tables:
- [ ] profiles: has college_email, college_id, is_verified
- [ ] canteen_orders: has orders
- [ ] post_likes: has likes
- [ ] post_comments: has comments
- [ ] community_posts: has posts

## 15. Production Ready
- [ ] All tests pass
- [ ] No console errors
- [ ] No 404 errors
- [ ] All images load
- [ ] All links work
- [ ] Mobile responsive
- [ ] Fast load times

## Issues Found
(List any issues here)

---

## Expected Results Summary
✅ Community verification: ONE TIME only
✅ Likes persist after refresh
✅ Comments persist after refresh
✅ Profile shows all user data
✅ Past orders visible
✅ Live orders work
✅ No WhatsApp redirect
✅ Profile button instead of logout
✅ Events show proper format
✅ All features working
