# Homepage CMS Testing Checklist

## Prerequisites
- [ ] Backend server running: `cd fresh-backend && php artisan serve`
- [ ] Frontend server running: `cd frontend && npm run dev`
- [ ] Login as admin: `admin@stadium.com` / `password`

---

## 1. Homepage Sections Testing

### Access & Navigation
- [ ] Click "Homepage Sections" in admin sidebar
- [ ] Page loads at `/admin/homepage-sections`
- [ ] See sections table with columns: Image, Section, Title, Order, Status, Actions

### Create Hero Section
- [ ] Click "Add New Section" button
- [ ] Modal opens with form
- [ ] Fill in:
  - Section Key: `hero`
  - Title: `Find Your Stadium Experience`
  - Subtitle: `Book tickets online with ease`
  - Description: `Browse matches and events from top stadiums`
  - Display Order: `1`
  - Is Active: ✓ checked
- [ ] Click "Choose Image" and upload hero banner (jpg/png, max 2MB)
- [ ] See image preview appear
- [ ] Add buttons:
  - Click "Add Button"
  - Text: `Browse Events`
  - URL: `/events`
  - Style: `primary`
  - Click "Add Button" again
  - Text: `Learn More`
  - URL: `/about`
  - Style: `secondary`
- [ ] Click "Save"
- [ ] See success message
- [ ] New hero section appears in table

### Create About Section
- [ ] Click "Add New Section"
- [ ] Fill in:
  - Section Key: `about`
  - Title: `About Our Stadium`
  - Description: `We provide the best ticketing experience...`
  - Display Order: `2`
- [ ] Upload about image
- [ ] Click "Save"
- [ ] See about section in table

### Create Footer Section
- [ ] Click "Add New Section"
- [ ] Fill in:
  - Section Key: `footer`
  - Title: `Stadium Ticket Booking`
  - Description: `Your trusted platform for stadium tickets`
  - Display Order: `99`
- [ ] Add multiple buttons for footer links (social media, etc.)
- [ ] Click "Save"

### Edit Section
- [ ] Click "Edit" button on hero section
- [ ] Modal opens with existing data pre-filled
- [ ] Change title to `Discover Amazing Events`
- [ ] Click "Save"
- [ ] See updated title in table

### Toggle Active Status
- [ ] Click "Hide" button on about section
- [ ] See status change to "Hidden" with eye-slash icon
- [ ] Click "Show" button
- [ ] See status change back to "Active" with eye icon

### Delete Section
- [ ] Click "Delete" button on a test section
- [ ] See confirmation dialog
- [ ] Click "OK" to confirm
- [ ] Section removed from table

### Image Upload Validation
- [ ] Try uploading file > 2MB
- [ ] See error message
- [ ] Try uploading .pdf file
- [ ] See error message (only images allowed)

---

## 2. Homepage Items Testing

### Access & Navigation
- [ ] Click "Homepage Items" in admin sidebar
- [ ] Page loads at `/admin/homepage-items`
- [ ] See filter tabs: All, Services, Menu, Testimonials, Team, Gallery, Features
- [ ] See items grid/table

### Create Service Items (3 items)
- [ ] Click "Add New Item" button
- [ ] Modal opens with form
- [ ] Fill in:
  - Section Type: `services`
  - Title: `Online Booking`
  - Description: `Book your tickets online 24/7`
  - Display Order: `1`
  - Is Active: ✓ checked
- [ ] Upload service icon/image
- [ ] Click "Save"
- [ ] Repeat for 2 more services:
  - `Secure Payment` / `Safe and secure payment gateway`
  - `Digital Tickets` / `Get QR code tickets instantly`

### Create Menu Items (4 items)
- [ ] Click "Add New Item"
- [ ] Fill in:
  - Section Type: `menu`
  - Title: `VIP Lounge Access`
  - Description: `Premium seating with lounge access`
  - Price: `150.00`
  - Category: `premium`
  - Display Order: `1`
- [ ] Upload menu image
- [ ] Click "Save"
- [ ] Repeat for 3 more menu items with different categories

### Create Testimonials (3 items)
- [ ] Click "Add New Item"
- [ ] Fill in:
  - Section Type: `testimonials`
  - Title: `John Smith`
  - Description: `"Great service! Booking was super easy and quick."`
  - Display Order: `1`
- [ ] Upload customer photo
- [ ] Click "Save"
- [ ] Repeat for 2 more testimonials

### Create Team Members (2 items)
- [ ] Click "Add New Item"
- [ ] Fill in:
  - Section Type: `team`
  - Title: `Sarah Johnson`
  - Description: `Stadium Manager`
  - Link URL: `https://linkedin.com/in/sarah`
  - Link Text: `Connect on LinkedIn`
  - Display Order: `1`
- [ ] Upload team member photo
- [ ] Click "Save"
- [ ] Repeat for 1 more team member

### Create Gallery Items (4 items)
- [ ] Click "Add New Item"
- [ ] Fill in:
  - Section Type: `gallery`
  - Title: `Stadium Night View`
  - Description: `Beautiful stadium lit up at night`
  - Display Order: `1`
- [ ] Upload gallery image
- [ ] Click "Save"
- [ ] Repeat for 3 more gallery images

### Filter Testing
- [ ] Click "Services" tab
- [ ] See only service items (3 items)
- [ ] Click "Menu" tab
- [ ] See only menu items (4 items)
- [ ] Click "Testimonials" tab
- [ ] See only testimonials (3 items)
- [ ] Click "Team" tab
- [ ] See only team members (2 items)
- [ ] Click "Gallery" tab
- [ ] See only gallery items (4 items)
- [ ] Click "All" tab
- [ ] See all items (16 total)

### Edit Item
- [ ] Click "Edit" button on a service item
- [ ] Modal opens with existing data
- [ ] Change title and description
- [ ] Click "Save"
- [ ] See updated data in grid

### Toggle Active Status
- [ ] Click "Hide" button on a menu item
- [ ] See status badge change to "Hidden"
- [ ] Click "Show" button
- [ ] See status change back to "Active"

### Delete Item
- [ ] Click "Delete" button on a test item
- [ ] See confirmation dialog
- [ ] Click "OK"
- [ ] Item removed from grid

### Category Filter (Menu Items)
- [ ] Click "Menu" tab
- [ ] See menu items with different categories displayed
- [ ] Verify prices are shown correctly

---

## 3. API Testing (Optional - Postman/Browser)

### Public API Endpoints
- [ ] GET `http://localhost:8000/api/homepage/sections`
  - Returns all active sections ordered
- [ ] GET `http://localhost:8000/api/homepage/sections/hero`
  - Returns hero section details
- [ ] GET `http://localhost:8000/api/homepage/items/services`
  - Returns active service items ordered
- [ ] GET `http://localhost:8000/api/homepage/content`
  - Returns all sections and items grouped

### Admin API Endpoints (with auth token)
- [ ] GET `http://localhost:8000/api/admin/homepage/sections`
  - Returns all sections (admin only)
- [ ] GET `http://localhost:8000/api/admin/homepage/items?section_type=menu`
  - Returns filtered menu items

---

## 4. Access Control Testing

### Admin Access (admin@stadium.com)
- [ ] Can access "Homepage Sections" page
- [ ] Can access "Homepage Items" page
- [ ] Can create/edit/delete sections
- [ ] Can create/edit/delete items

### Staff Access (staff@stadium.com)
- [ ] Logout from admin
- [ ] Login as `staff@stadium.com` / `password`
- [ ] Should NOT see "Homepage Sections" in sidebar
- [ ] Should NOT see "Homepage Items" in sidebar
- [ ] Direct URL access to `/admin/homepage-sections` should redirect
- [ ] Direct URL access to `/admin/homepage-items` should redirect

### Customer Access (customer@stadium.com)
- [ ] Logout from staff
- [ ] Login as `customer@stadium.com` / `password`
- [ ] Should NOT have access to admin area at all
- [ ] Can view customer homepage (future: with dynamic content)

---

## 5. File Upload Testing

### Valid Uploads
- [ ] Upload .jpg file < 2MB ✓
- [ ] Upload .jpeg file < 2MB ✓
- [ ] Upload .png file < 2MB ✓
- [ ] Upload .gif file < 2MB ✓
- [ ] Upload .webp file < 2MB ✓

### Invalid Uploads
- [ ] Upload file > 2MB → Error message
- [ ] Upload .pdf → Error message
- [ ] Upload .txt → Error message
- [ ] Upload .zip → Error message

### Storage Verification
- [ ] Check `fresh-backend/public/uploads/homepage/` folder
- [ ] See uploaded section images with unique names
- [ ] Check `fresh-backend/public/uploads/homepage/items/` folder
- [ ] See uploaded item images with unique names

---

## 6. UI/UX Testing

### Responsiveness
- [ ] Resize browser to mobile size
- [ ] Tables/grids adapt properly
- [ ] Modals are scrollable on small screens
- [ ] Buttons remain accessible

### Loading States
- [ ] See loading spinner when fetching data
- [ ] See loading on save button during submission

### Error Handling
- [ ] Try saving section without required fields
- [ ] See validation error messages
- [ ] Try uploading invalid file
- [ ] See appropriate error message

### Success Messages
- [ ] Create new section → Success message appears
- [ ] Edit section → Success message appears
- [ ] Delete section → Success message appears
- [ ] Toggle status → Success message appears

---

## 7. Data Validation

### Section Key Uniqueness
- [ ] Try creating two sections with same section_key
- [ ] Should see error (unique constraint)

### Required Fields
- [ ] Try saving section without section_key → Error
- [ ] Try saving section without title → Error
- [ ] Try saving item without section_type → Error
- [ ] Try saving item without title → Error

### Display Order
- [ ] Create sections with orders: 1, 2, 3, 99
- [ ] Verify they appear in correct order in table
- [ ] Change order of a section
- [ ] Verify order updates in table

---

## 8. Database Verification (Optional)

### Check Tables
```sql
-- In fresh-backend folder:
sqlite3 database/database.sqlite

-- Check sections
SELECT * FROM homepage_sections;

-- Check items
SELECT * FROM homepage_items;

-- Check active sections only
SELECT * FROM homepage_sections WHERE is_active = 1;

-- Check items by type
SELECT * FROM homepage_items WHERE section_type = 'services';
```

---

## 9. Performance Testing

### Load Testing
- [ ] Create 20+ items in Homepage Items
- [ ] Page loads quickly
- [ ] Filtering works smoothly
- [ ] Image loading is optimized

### Image Optimization
- [ ] Upload high-resolution images
- [ ] Check if images are displayed properly
- [ ] Check file sizes in uploads folder

---

## 10. Future Enhancements (Not Required Now)

### Customer Homepage Integration
- [ ] Update customer `Home.jsx` to fetch from API
- [ ] Display dynamic hero banner
- [ ] Show services from database
- [ ] Show menu items
- [ ] Show testimonials
- [ ] Show gallery
- [ ] Replace hardcoded content with CMS data

### Advanced Features
- [ ] Drag-and-drop reordering
- [ ] Bulk actions (delete multiple items)
- [ ] Image cropping/editing
- [ ] Rich text editor for descriptions
- [ ] Preview before publish
- [ ] Revision history

---

## Summary

**Total Tests to Run:**
- ✅ Homepage Sections: 10 test groups
- ✅ Homepage Items: 9 test groups  
- ✅ API Testing: 2 test groups
- ✅ Access Control: 3 user roles
- ✅ File Uploads: 2 test groups
- ✅ UI/UX: 4 test groups
- ✅ Data Validation: 3 test groups

**Expected Results:**
- Admin can fully control all homepage content
- Staff and customers have no access
- Images upload correctly to designated folders
- All CRUD operations work smoothly
- Filtering and toggling work as expected
- Validation prevents invalid data

---

## Quick Start Commands

```bash
# Terminal 1 - Backend
cd "d:\ticket stadium online\fresh-backend"
php artisan serve

# Terminal 2 - Frontend
cd "d:\ticket stadium online\frontend"
npm run dev

# Login Credentials
Admin: admin@stadium.com / password
```

---

## Need Help?

- Check `HOMEPAGE-CMS-COMPLETE-GUIDE.md` for detailed documentation
- Check `START-HOMEPAGE-CMS.txt` for quick start guide
- Check `HOMEPAGE-CMS-READY.txt` for current status

---

**Testing Date:** _____________
**Tested By:** _____________
**Issues Found:** _____________
**Status:** [ ] PASS  [ ] FAIL  [ ] PARTIAL
