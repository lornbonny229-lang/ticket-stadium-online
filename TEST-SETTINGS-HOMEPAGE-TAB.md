# Test Guide: Settings Homepage Tab

## Overview
This guide helps you test the newly implemented "Homepage" tab in the Admin Settings page, which provides centralized management for hero banners and promotional offers.

## Prerequisites

### 1. Start Backend Server
```bash
cd "d:\ticket stadium online\fresh-backend"
php artisan serve
```
Expected output: `Laravel development server started: http://127.0.0.1:8000`

### 2. Start Frontend Server
```bash
cd "d:\ticket stadium online\frontend"
npm run dev
```
Expected output: `Local: http://localhost:5173/`

### 3. Test Credentials
```
Admin:    admin@stadium.com / password
Staff:    staff@stadium.com / password
Customer: customer@stadium.com / password
```

---

## Test Plan

### Test 1: Admin Can Access Settings → Homepage Tab ✅

**Steps:**
1. Open http://localhost:5173
2. Click "Login" button
3. Enter: admin@stadium.com / password
4. Click "Sign In"
5. You should be at Admin Dashboard
6. Look at the left sidebar menu
7. Click "Settings" (gear icon)

**Expected Result:**
- Settings page loads
- You see 7 tabs at the top:
  - General
  - Booking
  - Payment
  - Email
  - Security
  - Maintenance
  - **Homepage** ← New tab!

**Steps (continued):**
8. Click "Homepage" tab

**Expected Result:**
- Tab content shows:
  - ✅ "Homepage Content Management" heading
  - ✅ Description: "Manage hero banners, promotional offers..."
  - ✅ Two colorful cards:
    - **Blue card**: "Hero Banners" with image icon
    - **Green card**: "Promotional Offers" with tag icon
  - ✅ "Quick Tips" section with 5 tips
  - ✅ "Admin Only Access" notice with shield icon

**Screenshot Checklist:**
- [ ] Homepage tab is visible and clickable
- [ ] Two management cards are displayed side-by-side
- [ ] Cards have proper colors (blue and green gradients)
- [ ] Icons display correctly (FiImage and FiTag)
- [ ] Text is readable in both light and dark mode

---

### Test 2: Hero Banners Card Navigation ✅

**Steps:**
1. From the Homepage tab in Settings
2. Hover over the "Hero Banners" blue card
3. Card should show hover effect (border changes, shadow appears)
4. Click on the "Hero Banners" card

**Expected Result:**
- Navigate to `/admin/hero-banners`
- Hero Banners management page loads
- You see:
  - Page title: "Hero Banners"
  - "Add New Banner" button (top right)
  - Table/grid with existing banners (if any)
  - Each banner shows: image, title, description, order, status, actions

**Steps (continued):**
5. Click browser back button or "Settings" in sidebar

**Expected Result:**
- Return to Settings page
- Homepage tab should still be active

---

### Test 3: Promotional Offers Card Navigation ✅

**Steps:**
1. From the Homepage tab in Settings
2. Hover over the "Promotional Offers" green card
3. Card should show hover effect
4. Click on the "Promotional Offers" card

**Expected Result:**
- Navigate to `/admin/promotional-offers`
- Promotional Offers management page loads
- You see:
  - Page title: "Promotional Offers"
  - "Add New Offer" button (top right)
  - Table/grid with existing offers (if any)
  - Each offer shows: title, discount %, color, validity dates, status, actions

**Steps (continued):**
5. Click browser back button or "Settings" in sidebar

**Expected Result:**
- Return to Settings page
- Homepage tab should still be active

---

### Test 4: Staff Cannot Access Settings ❌

**Steps:**
1. Logout from admin account
2. Login with: staff@stadium.com / password
3. You should be at Staff Dashboard
4. Look at the left sidebar menu

**Expected Result:**
- ❌ NO "Settings" menu item visible
- Staff only sees:
  - Dashboard
  - Bookings
  - Verify Tickets
  - Check In
  - Payments

**Steps (continued):**
5. Manually type in browser: `http://localhost:5173/admin/settings`
6. Press Enter

**Expected Result:**
- ❌ Access denied or redirect to Staff Dashboard
- OR 403/404 error page
- Staff CANNOT access Settings page

**Steps (continued):**
7. Try: `http://localhost:5173/admin/hero-banners`
8. Try: `http://localhost:5173/admin/promotional-offers`

**Expected Result:**
- ❌ Both URLs should be blocked
- Staff cannot access homepage management pages

---

### Test 5: Customer Cannot Access Settings ❌

**Steps:**
1. Logout from staff account
2. Login with: customer@stadium.com / password
3. You should be at Customer Home page
4. Look at navigation/header

**Expected Result:**
- ❌ NO "Settings" link anywhere
- Customer only sees:
  - Home
  - Events
  - My Bookings
  - Profile

**Steps (continued):**
5. Manually type: `http://localhost:5173/admin/settings`
6. Press Enter

**Expected Result:**
- ❌ Access denied or redirect to Customer Home
- Customer CANNOT access Settings page

**Steps (continued):**
7. Try: `http://localhost:5173/admin/hero-banners`
8. Try: `http://localhost:5173/admin/promotional-offers`

**Expected Result:**
- ❌ Both URLs should be blocked
- Customer cannot access homepage management pages

---

### Test 6: Dark Mode Support 🌓

**Steps:**
1. Login as admin
2. Go to Settings → Homepage tab
3. Look for theme toggle (sun/moon icon) in top right
4. Click to toggle dark mode

**Expected Result:**
- ✅ Homepage tab content switches to dark theme
- ✅ Cards remain readable with adjusted colors
- ✅ Text color changes appropriately
- ✅ Tips section has dark background
- ✅ Icons remain visible

**Steps (continued):**
5. Toggle back to light mode

**Expected Result:**
- ✅ Everything returns to light theme smoothly

---

### Test 7: Responsive Design 📱

**Steps:**
1. Open browser developer tools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Test these viewport sizes:
   - Desktop: 1920x1080
   - Laptop: 1366x768
   - Tablet: 768x1024
   - Mobile: 375x667

**Expected Result (Desktop/Laptop):**
- ✅ Two cards display side-by-side
- ✅ Full width utilization
- ✅ Proper spacing

**Expected Result (Tablet):**
- ✅ Cards might stack or shrink
- ✅ Text remains readable
- ✅ Clickable areas are large enough

**Expected Result (Mobile):**
- ✅ Cards stack vertically
- ✅ Full width cards
- ✅ Touch-friendly buttons

---

## Test 8: End-to-End Flow ✅

**Complete workflow test:**

**Steps:**
1. Login as admin
2. Go to Settings → Homepage tab
3. Click "Hero Banners" card
4. Click "Add New Banner"
5. Fill in:
   - Title: "Test Banner"
   - Description: "This is a test"
   - Button Text: "Learn More"
   - Button Link: "/events"
   - Upload image (any image file)
6. Click "Save" or "Create"
7. Verify banner appears in list
8. Toggle "Active" status ON
9. Navigate back to Settings
10. Click "Promotional Offers" card
11. Click "Add New Offer"
12. Fill in:
    - Title: "Test Offer"
    - Description: "Limited time deal"
    - Discount: 20
    - Color: #FF5722 (pick orange)
    - Valid From: Today
    - Valid Until: 7 days from now
13. Click "Save" or "Create"
14. Verify offer appears in list
15. Toggle "Active" status ON
16. Logout
17. Visit homepage as guest: http://localhost:5173
18. Check if:
    - Test banner appears in carousel
    - Test offer appears in offers section

**Expected Result:**
- ✅ All CRUD operations work smoothly
- ✅ New banner displays on homepage
- ✅ New offer displays on homepage
- ✅ Changes are immediate (no cache issues)

---

## Common Issues & Solutions

### Issue 1: Settings Tab Not Showing
**Problem:** Homepage tab doesn't appear in Settings
**Solution:** 
- Check browser console for errors
- Verify Settings.jsx was updated correctly
- Clear browser cache (Ctrl+Shift+R)

### Issue 2: Cards Not Clickable
**Problem:** Clicking cards doesn't navigate
**Solution:**
- Check if routes exist in App.jsx
- Verify Link import from react-router-dom
- Check browser console for routing errors

### Issue 3: Icons Missing
**Problem:** FiImage or FiTag icons don't show
**Solution:**
- Verify react-icons/fi is installed: `npm list react-icons`
- Check imports in Settings.jsx
- Restart frontend dev server

### Issue 4: Staff Can Access Settings
**Problem:** Staff user can see Settings menu
**Solution:**
- Check ProtectedRoute component has adminOnly={true}
- Verify StaffLayout.jsx doesn't include Settings
- Check role_id in database (admin should be 3, staff should be 2)

### Issue 5: Dark Mode Not Working
**Problem:** Theme doesn't switch properly
**Solution:**
- Check if dark: classes are applied correctly
- Verify Tailwind dark mode is enabled
- Test with browser DevTools element inspector

---

## Success Criteria Checklist

- [ ] Admin can access Settings → Homepage tab
- [ ] Two management cards display correctly
- [ ] Hero Banners card navigates to `/admin/hero-banners`
- [ ] Promotional Offers card navigates to `/admin/promotional-offers`
- [ ] Quick Tips section is visible and helpful
- [ ] Admin Only Access notice is present
- [ ] Staff CANNOT see Settings menu item
- [ ] Staff CANNOT access Settings URL directly
- [ ] Customer CANNOT see Settings anywhere
- [ ] Customer CANNOT access Settings URL directly
- [ ] Dark mode works correctly on Homepage tab
- [ ] Cards are responsive on mobile/tablet
- [ ] Hover effects work smoothly
- [ ] No console errors in browser
- [ ] All icons display correctly
- [ ] Text is readable in both themes

---

## Browser Console Commands

Test authentication and role:
```javascript
// Check current user
JSON.parse(localStorage.getItem('user'))

// Should show role_id: 3 for admin, 2 for staff, 1 for customer
```

Test navigation programmatically:
```javascript
// Try to navigate to Settings
window.location.href = '/admin/settings'

// Should work for admin, redirect for staff/customer
```

---

## Database Verification

Check admin role:
```bash
cd "d:\ticket stadium online\fresh-backend"
php artisan tinker
```

```php
// Find admin user
$admin = User::where('email', 'admin@stadium.com')->first();
echo "Role ID: " . $admin->role_id; // Should be 3

// Find staff user
$staff = User::where('email', 'staff@stadium.com')->first();
echo "Role ID: " . $staff->role_id; // Should be 2

// Check hero banners exist
HeroBanner::count(); // Should be > 0

// Check promotional offers exist
PromotionalOffer::count(); // Should be > 0
```

---

## Visual Inspection Points

### Homepage Tab Layout:
```
┌─────────────────────────────────────────┐
│ Homepage Content Management             │
│ Description text here...                │
├──────────────────┬──────────────────────┤
│ 🖼️ Hero Banners  │  🏷️ Promo Offers     │
│ (Blue Card)      │  (Green Card)        │
│ Manage banners→  │  Manage offers→      │
├──────────────────┴──────────────────────┤
│ 💡 Quick Tips                           │
│ • Tip 1                                 │
│ • Tip 2                                 │
│ • Tip 3                                 │
├─────────────────────────────────────────┤
│ 🛡️ Admin Only Access                    │
│ Only admins can manage...               │
└─────────────────────────────────────────┘
```

### Color Codes:
- Hero Banners Card: Blue gradient (#3B82F6 → #4F46E5)
- Promotional Offers Card: Green gradient (#10B981 → #059669)
- Quick Tips: Light blue background (#EFF6FF)
- Admin Notice: Amber/orange background (#FEF3C7)

---

## Next Steps After Testing

Once all tests pass:

1. ✅ Document any bugs found
2. ✅ Take screenshots for documentation
3. ✅ Test on different browsers (Chrome, Firefox, Edge)
4. ✅ Verify mobile responsiveness on real devices
5. ✅ Test with multiple admin users simultaneously
6. ✅ Test with slow network (throttle in DevTools)
7. ✅ Run accessibility audit (Lighthouse)
8. ✅ Check for console warnings

---

## Support

If issues persist:
1. Check the complete documentation: `SETTINGS-HOMEPAGE-TAB-COMPLETE.md`
2. Review the flow diagram (Mermaid chart)
3. Inspect browser console for specific errors
4. Check Laravel logs: `fresh-backend/storage/logs/laravel.log`
5. Verify database has seeded data: `php artisan db:seed HomepageContentSeeder`

---

**Test Date:** _____________
**Tester:** _____________
**Result:** [ ] PASS  [ ] FAIL
**Notes:** _____________________________________
