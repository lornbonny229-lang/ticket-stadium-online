@echo off
echo ========================================
echo   NEW DYNAMIC HOMEPAGE - Quick Test
echo ========================================
echo.
echo This will help you test the new CMS-powered homepage
echo.

echo Step 1: Make sure servers are running
echo ----------------------------------------
echo Backend: cd fresh-backend ^&^& php artisan serve
echo Frontend: cd frontend ^&^& npm run dev
echo.
pause

echo.
echo Step 2: Login as Admin
echo ----------------------------------------
echo URL: http://localhost:5173/login
echo Email: admin@stadium.com
echo Password: password
echo.
pause

echo.
echo Step 3: Add Hero Section
echo ----------------------------------------
echo 1. Click "Homepage Sections" in sidebar
echo 2. Click "Add New Section"
echo 3. Fill in:
echo    - Section Key: hero
echo    - Title: Experience Amazing Events
echo    - Subtitle: New Events Added Daily
echo    - Description: Your gateway to unforgettable moments
echo    - Upload a banner image
echo    - Add button: Browse Events → /events (primary)
echo 4. Click "Save"
echo.
pause

echo.
echo Step 4: Add Services
echo ----------------------------------------
echo 1. Click "Homepage Items" in sidebar
echo 2. Click "Add New Item"
echo 3. Select Section Type: services
echo 4. Add 3 services:
echo    a) Online Booking - Book tickets 24/7
echo    b) Secure Payment - Safe payment gateway
echo    c) Digital Tickets - Get QR codes instantly
echo 5. Upload icons for each
echo 6. Click "Save" for each
echo.
pause

echo.
echo Step 5: Add About Section
echo ----------------------------------------
echo 1. Go back to "Homepage Sections"
echo 2. Click "Add New Section"
echo 3. Fill in:
echo    - Section Key: about
echo    - Title: About Our Stadium
echo    - Description: We provide the best experience...
echo    - Upload about image
echo 4. Click "Save"
echo.
pause

echo.
echo Step 6: Add Menu Items
echo ----------------------------------------
echo 1. Go to "Homepage Items"
echo 2. Add menu items:
echo    - VIP Lounge Access - $150 (premium)
echo    - Standard Seating - $50 (regular)
echo    - Family Package - $200 (family)
echo 3. Upload images for each
echo 4. Click "Save"
echo.
pause

echo.
echo Step 7: Add Testimonials
echo ----------------------------------------
echo 1. Go to "Homepage Items"
echo 2. Add testimonials:
echo    - John Smith - "Great service!"
echo    - Sarah Lee - "Easy booking process"
echo    - Mike Wilson - "Best tickets ever"
echo 3. Upload customer photos
echo 4. Click "Save"
echo.
pause

echo.
echo Step 8: View Customer Homepage
echo ----------------------------------------
echo 1. Logout from admin
echo 2. Visit: http://localhost:5173/
echo 3. You should see:
echo    ✓ Hero banner (dynamic)
echo    ✓ Services section (3 cards)
echo    ✓ About section (with image)
echo    ✓ Menu items (4 cards with prices)
echo    ✓ Events section (from database)
echo    ✓ Testimonials (3 customer reviews)
echo 4. Try the search bar
echo 5. Click buttons to test navigation
echo.
pause

echo.
echo ========================================
echo   Testing Complete!
echo ========================================
echo.
echo Your homepage is now 100%% CMS-controlled!
echo.
echo What you can do now:
echo - Edit any section content from admin
echo - Add/remove items dynamically
echo - Upload new images
echo - Change text, buttons, links
echo - Show/hide sections
echo - Reorder items
echo.
echo All changes appear INSTANTLY on homepage!
echo.
echo For detailed guide, see: NEW-DYNAMIC-HOMEPAGE.md
echo.
pause
