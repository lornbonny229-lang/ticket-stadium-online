# Implementation Plan: Homepage Customization System

## Overview
Create a complete homepage customization system with admin-controllable hero banners and promotional offers, similar to RedBus homepage design. The system will allow dynamic content management from the admin panel while maintaining all existing homepage functionality.

## Codebase Patterns Discovered

### Backend (Laravel 10)
- **Migration naming**: `YYYY_MM_DD_HHMMSS_create_table_name.php` (e.g., `2024_01_01_000003_create_events_table.php`)
- **Model pattern**: Fillable attributes, casts for dates/decimals, relationships via belongsTo/hasMany
- **API controller pattern**: Returns JSON with `['success' => true, 'data' => $resource, 'message' => '...']` structure
- **File upload pattern**: Direct save to `public/uploads/{category}/`, store path as `/uploads/{category}/{filename}` in database
- **Image validation**: `image|mimes:jpeg,png,jpg,gif|max:2048` (max 2MB)
- **Admin auth**: Routes under `middleware(['auth:sanctum', 'admin'])->prefix('admin')` using AdminMiddleware
- **No storage:link needed**: Project uses direct public/uploads/, not storage/app/public

### Frontend (React 18)
- **API service pattern**: Returns `{ data, error }` object, uses `handleApiError()` for error extraction
- **Axios setup**: Token from `localStorage.getItem('auth_token')`, base URL `/api`, proxy to `http://localhost:8000`
- **Admin routes**: Registered in App.jsx under `<ProtectedRoute adminOnly={true}>`
- **AdminLayout navigation**: Array of `navItems` with path, icon (from react-icons/fi), label
- **Package.json**: No carousel library installed - need to add `react-slick` and `slick-carousel`
- **Current Home.jsx structure**: Hero section with gradient, search bar, stats (3 cards), features (3 cards), events list, CTA section

## Implementation Plan

### BACKEND IMPLEMENTATION

- [ ] 1. Create hero_banners migration file at `d:\ticket stadium online\fresh-backend\database\migrations\2024_01_20_000001_create_hero_banners_table.php`
      - Schema: id, title (string 255), subtitle (text nullable), image (string 255), link_url (string 255 nullable), link_text (string 100 nullable), display_order (integer default 0), is_active (boolean default true), timestamps
      - Use Blueprint methods: $table->id(), $table->string(), $table->text(), $table->integer(), $table->boolean(), $table->timestamps()
      - Follow pattern from events migration (2024_01_01_000003_create_events_table.php)
      Files: `d:\ticket stadium online\fresh-backend\database\migrations\2024_01_20_000001_create_hero_banners_table.php`
      Verify: Run `php artisan migrate` in fresh-backend directory and confirm no errors

- [ ] 2. Create promotional_offers migration file at `d:\ticket stadium online\fresh-backend\database\migrations\2024_01_20_000002_create_promotional_offers_table.php`
      - Schema: id, title (string 255), description (text nullable), discount_text (string 100 nullable), badge_text (string 50 nullable), badge_color (string 50 default '#3B82F6'), image (string 255), code (string 100 nullable), valid_from (date), valid_until (date), display_order (integer default 0), is_active (boolean default true), timestamps
      - Add index on valid_from and valid_until for query performance
      Files: `d:\ticket stadium online\fresh-backend\database\migrations\2024_01_20_000002_create_promotional_offers_table.php`
      Verify: Run `php artisan migrate` in fresh-backend directory and confirm both tables created

- [ ] 3. Create HeroBanner model at `d:\ticket stadium online\fresh-backend\app\Models\HeroBanner.php`
      - Fillable: ['title', 'subtitle', 'image', 'link_url', 'link_text', 'display_order', 'is_active']
      - Casts: ['is_active' => 'boolean', 'display_order' => 'integer']
      - Scope: scopeActive($query) { return $query->where('is_active', true)->orderBy('display_order'); }
      - Follow pattern from Event.php model
      Files: `d:\ticket stadium online\fresh-backend\app\Models\HeroBanner.php`
      Verify: Run `php artisan tinker` and execute `HeroBanner::query()->toSql()` to confirm model works

- [ ] 4. Create PromotionalOffer model at `d:\ticket stadium online\fresh-backend\app\Models\PromotionalOffer.php`
      - Fillable: ['title', 'description', 'discount_text', 'badge_text', 'badge_color', 'image', 'code', 'valid_from', 'valid_until', 'display_order', 'is_active']
      - Casts: ['is_active' => 'boolean', 'display_order' => 'integer', 'valid_from' => 'date', 'valid_until' => 'date']
      - Scope: scopeActive($query) { return $query->where('is_active', true)->orderBy('display_order'); }
      - Scope: scopeValid($query) { return $query->where('valid_from', '<=', now())->where('valid_until', '>=', now()); }
      Files: `d:\ticket stadium online\fresh-backend\app\Models\PromotionalOffer.php`
      Verify: Run `php artisan tinker` and execute `PromotionalOffer::active()->valid()->toSql()` to confirm scopes work

- [ ] 5. Create public HeroBannerController at `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\HeroBannerController.php`
      - Method: index() - Return HeroBanner::active()->get() with success response structure
      - No authentication required (public endpoint)
      - Response: ['success' => true, 'data' => $banners]
      Files: `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\HeroBannerController.php`
      Verify: Add route and test with curl: `curl http://localhost:8000/api/hero-banners`

- [ ] 6. Create public PromotionalOfferController at `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\PromotionalOfferController.php`
      - Method: index() - Return PromotionalOffer::active()->valid()->get() with success response
      - No authentication required (public endpoint)
      Files: `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\PromotionalOfferController.php`
      Verify: Add route and test with curl: `curl http://localhost:8000/api/promotional-offers`

- [ ] 7. Create admin HeroBannerController at `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\Admin\HeroBannerController.php`
      - Methods: index(), store(), show($id), update($id), destroy($id)
      - store() validation: title required|string|max:255, subtitle nullable|string, image nullable|image|mimes:jpeg,png,jpg,webp|max:2048, link_url nullable|url, link_text nullable|string|max:100, display_order nullable|integer, is_active nullable|boolean
      - Image upload: $image->move(public_path('uploads/banners'), $imageName); store as '/uploads/banners/{filename}'
      - Create directory if not exists: if (!file_exists(public_path('uploads/banners'))) mkdir(public_path('uploads/banners'), 0777, true);
      - update() handles old image deletion: if ($banner->image && file_exists(public_path($banner->image))) unlink(public_path($banner->image));
      - Follow pattern from EventController (store/update with image handling)
      Files: `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\Admin\HeroBannerController.php`
      Verify: Test with API client (Postman/Insomnia) - create banner with image upload

- [ ] 8. Create admin PromotionalOfferController at `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\Admin\PromotionalOfferController.php`
      - Methods: index(), store(), show($id), update($id), destroy($id)
      - store() validation: title required|string|max:255, description nullable|string, discount_text nullable|string|max:100, badge_text nullable|string|max:50, badge_color nullable|string|max:50, image required|image|mimes:jpeg,png,jpg,webp|max:2048, code nullable|string|max:100, valid_from required|date, valid_until required|date|after:valid_from, display_order nullable|integer, is_active nullable|boolean
      - Image upload to public/uploads/offers/ following same pattern as banners
      - Ensure valid_until is after valid_from in validation
      Files: `d:\ticket stadium online\fresh-backend\app\Http\Controllers\Api\Admin\PromotionalOfferController.php`
      Verify: Test with API client - create offer with date validation

- [ ] 9. Add API routes to `d:\ticket stadium online\fresh-backend\routes\api.php`
      - Public routes (after existing public routes, before authenticated section): GET /hero-banners, GET /promotional-offers
      - Admin routes (inside admin middleware group): Full CRUD for /admin/hero-banners and /admin/promotional-offers
      - Use controller imports: use App\Http\Controllers\Api\HeroBannerController; use App\Http\Controllers\Api\PromotionalOfferController; use App\Http\Controllers\Api\Admin\HeroBannerController as AdminHeroBannerController; use App\Http\Controllers\Api\Admin\PromotionalOfferController as AdminPromotionalOfferController;
      - Public: Route::get('/hero-banners', [HeroBannerController::class, 'index'])->middleware('throttle:1000,1'); Route::get('/promotional-offers', [PromotionalOfferController::class, 'index'])->middleware('throttle:1000,1');
      - Admin: Route::apiResource('hero-banners', AdminHeroBannerController::class); Route::apiResource('promotional-offers', AdminPromotionalOfferController::class);
      Files: `d:\ticket stadium online\fresh-backend\routes\api.php`
      Verify: Run `php artisan route:list | findstr banner` and `php artisan route:list | findstr offer` to confirm routes registered

### FRONTEND IMPLEMENTATION

- [ ] 10. Install carousel dependencies in frontend
      - Run: `npm install react-slick slick-carousel` in frontend directory
      - react-slick: Carousel component library for React
      - slick-carousel: Required CSS and assets for react-slick
      Files: `d:\ticket stadium online\frontend\package.json` (auto-updated)
      Verify: Check package.json contains both dependencies, run `npm list react-slick slick-carousel`

- [ ] 11. Create homeService.js at `d:\ticket stadium online\frontend\src\services\homeService.js`
      - Import api from './api' (follows pattern from eventService.js)
      - Function: getHeroBanners() - async function returning { data, error }, calls api.get('/hero-banners')
      - Function: getPromotionalOffers() - async function returning { data, error }, calls api.get('/promotional-offers')
      - Use try/catch with handleApiError for error handling (same pattern as eventService.js)
      Files: `d:\ticket stadium online\frontend\src\services\homeService.js`
      Verify: Import in Home.jsx and check browser network tab shows API calls

- [ ] 12. Update Home.jsx at `d:\ticket stadium online\frontend\src\pages\customer\Home.jsx` - Add hero carousel
      - Import: react-slick (import Slider from "react-slick"), CSS files ("slick-carousel/slick/slick.css", "slick-carousel/slick/slick-theme.css")
      - Import: getHeroBanners, getPromotionalOffers from homeService
      - Add state: [heroBanners, setHeroBanners], [offers, setOffers]
      - Fetch in useEffect: call both API functions, handle nested response structure (data?.data?.data || data?.data || data)
      - Replace static hero section with Slider component wrapping multiple hero slides
      - Slider settings: dots: true, infinite: true, speed: 500, slidesToShow: 1, autoplay: true, autoplaySpeed: 5000, arrows: true
      - Each slide renders banner with gradient overlay, title, subtitle, CTA button using link_url and link_text
      - Keep existing search bar below carousel
      - Fallback: if no banners, show existing static hero
      Files: `d:\ticket stadium online\frontend\src\pages\customer\Home.jsx`
      Verify: Visit http://localhost:5173/ and see carousel with navigation dots

- [ ] 13. Update Home.jsx - Add promotional offers section
      - Insert new section after search bar/hero, before stats section
      - Title: "🎁 Offers for You" with gradient styling
      - Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6
      - Each offer card: rounded-2xl with colorful background (use badge_color from API), image, badge (badge_text), title, discount_text prominent, description, code display
      - Card styling: transform hover:scale-105 transition-all, shadow-lg, overflow-hidden
      - Badge: absolute top-2 right-2, rounded-full px-3 py-1, font-bold
      - Handle image URL: prepend 'http://localhost:8000' if path starts with '/'
      - Show only if offers.length > 0
      Files: `d:\ticket stadium online\frontend\src\pages\customer\Home.jsx`
      Verify: Offers section displays between hero and stats with responsive grid

- [ ] 14. Create HeroBanners admin page at `d:\ticket stadium online\frontend\src\pages\admin\HeroBanners.jsx`
      - Layout: AdminLayout wrapper
      - State: banners list, loading, error, modal (isOpen, mode: 'create'|'edit', formData)
      - Fetch: useEffect calling GET /admin/hero-banners with auth token
      - Table columns: Image preview (thumbnail 80x80), Title, Subtitle, Link, Order, Active status (toggle switch), Actions (Edit, Delete)
      - Modal form fields: title (text), subtitle (textarea), image (file upload with preview), link_url (text), link_text (text), display_order (number), is_active (checkbox)
      - CRUD operations: handleCreate (POST /admin/hero-banners with FormData), handleUpdate (PUT with FormData), handleDelete (DELETE), handleToggleActive (PUT with is_active toggle)
      - FormData for file upload: append all fields including image file
      - Follow pattern from existing admin pages (EventList structure)
      Files: `d:\ticket stadium online\frontend\src\pages\admin\HeroBanners.jsx`
      Verify: Navigate to /admin/hero-banners, test CRUD operations, check image uploads appear in public/uploads/banners/

- [ ] 15. Create PromotionalOffers admin page at `d:\ticket stadium online\frontend\src\pages\admin\PromotionalOffers.jsx`
      - Layout: AdminLayout wrapper
      - State: offers list, loading, error, modal (isOpen, mode, formData)
      - Fetch: useEffect calling GET /admin/promotional-offers with auth token
      - Table columns: Image preview, Title, Discount Text, Badge, Valid Dates (from - until), Code, Order, Active, Actions
      - Modal form fields: title, description (textarea), discount_text, badge_text, badge_color (color picker or text), image (file upload), code, valid_from (date), valid_until (date), display_order, is_active
      - Date validation: valid_until must be >= valid_from, show error if invalid
      - Color picker: use input type="color" for badge_color with default #3B82F6
      - CRUD operations with FormData for image uploads
      Files: `d:\ticket stadium online\frontend\src\pages\admin\PromotionalOffers.jsx`
      Verify: Navigate to /admin/promotional-offers, test date validation, color selection, image uploads

- [ ] 16. Add admin service functions at `d:\ticket stadium online\frontend\src\services\adminService.js`
      - Add functions: getHeroBanners(), createHeroBanner(formData), updateHeroBanner(id, formData), deleteHeroBanner(id), getPromotionalOffers(), createPromotionalOffer(formData), updatePromotionalOffer(id, formData), deletePromotionalOffer(id)
      - All use api from './api' with Bearer token automatically attached via interceptor
      - FormData requests: axios automatically sets Content-Type: multipart/form-data
      - Return { data, error } structure matching existing pattern
      Files: `d:\ticket stadium online\frontend\src\services\adminService.js`
      Verify: Check existing adminService functions and follow same pattern, test API calls return expected structure

- [ ] 17. Add routes to App.jsx at `d:\ticket stadium online\frontend\src\App.jsx`
      - Import: HeroBanners and PromotionalOffers components
      - Add routes in admin section (after existing admin routes, before catch-all):
        - <Route path="/admin/hero-banners" element={<ProtectedRoute adminOnly={true}><HeroBanners /></ProtectedRoute>} />
        - <Route path="/admin/promotional-offers" element={<ProtectedRoute adminOnly={true}><PromotionalOffers /></ProtectedRoute>} />
      - Follow exact pattern from existing admin routes (EventList, StadiumList, etc.)
      Files: `d:\ticket stadium online\frontend\src\App.jsx`
      Verify: Visit http://localhost:5173/admin/hero-banners and /admin/promotional-offers to confirm routes work

- [ ] 18. Update AdminLayout navigation at `d:\ticket stadium online\frontend\src\layouts\AdminLayout.jsx`
      - Import icons: FiImage, FiGift from 'react-icons/fi'
      - Add new section in navItems array after 'Reports' and before 'Settings':
        - { path: '/admin/hero-banners', icon: FiImage, label: 'Hero Banners' }
        - { path: '/admin/promotional-offers', icon: FiGift, label: 'Promotional Offers' }
      - Consider grouping: add comment "// Content Management" above these items
      Files: `d:\ticket stadium online\frontend\src\layouts\AdminLayout.jsx`
      Verify: Admin sidebar shows two new menu items with icons in correct order

### DATA SEEDING & TESTING

- [ ] 19. Create sample data seeder at `d:\ticket stadium online\fresh-backend\database\seeders\HomeContentSeeder.php`
      - Use php artisan make:seeder HomeContentSeeder
      - Create 2 hero banners: Banner 1 (title: "Experience Live Sports", subtitle: "Book your tickets now for the biggest events", display_order: 1), Banner 2 (title: "Exclusive Stadium Access", subtitle: "Premium seats available", display_order: 2)
      - Create 4 promotional offers with varied badge colors: Offer 1 (title: "Bus Pass Special", badge_text: "BUS", badge_color: "#FCD34D", discount_text: "20% OFF"), Offer 2 (title: "Ferry Tickets", badge_text: "FERRY", badge_color: "#F472B6"), Offer 3 (title: "Weekend Deal", badge_text: "WEEKEND", badge_color: "#60A5FA"), Offer 4 (title: "Group Booking", badge_text: "GROUP", badge_color: "#34D399")
      - Set valid dates: valid_from = today, valid_until = 30 days from now
      - Note: Images will be added manually via admin panel after testing
      Files: `d:\ticket stadium online\fresh-backend\database\seeders\HomeContentSeeder.php`
      Verify: Run `php artisan db:seed --class=HomeContentSeeder` and check database tables contain records

- [ ] 20. Create uploads directories
      - Ensure directories exist: public/uploads/banners/ and public/uploads/offers/
      - Create via backend or manually
      - Set proper permissions (writable)
      Files: Directory structure only
      Verify: Run `dir /s public\uploads` in fresh-backend to confirm directories exist

- [ ] 21. Final integration testing
      - Backend: Run migrations, seeder, verify API endpoints return data with `curl http://localhost:8000/api/hero-banners` and `curl http://localhost:8000/api/promotional-offers`
      - Frontend: Run `npm install`, then `npm run build` in frontend directory to ensure no build errors
      - Test admin CRUD: Login as admin, navigate to Hero Banners, create banner with image, verify image appears
      - Test admin offers: Create promotional offer with image, test date validation, verify color picker works
      - Test homepage: Visit homepage, verify carousel shows (with sample data or admin-created), verify offers section displays
      - Test responsive design: Check mobile view (browser dev tools), verify carousel navigation works on mobile
      - Test dark mode: Toggle dark mode, verify colors/contrasts work for new sections
      Files: N/A (verification only)
      Verify: Full end-to-end workflow: admin creates content → content appears on homepage → customers see dynamic content

## Verification Commands

### Backend Verification
```cmd
cd "d:\ticket stadium online\fresh-backend"
php artisan migrate
php artisan route:list | findstr banner
php artisan route:list | findstr offer
php artisan db:seed --class=HomeContentSeeder
```

### Frontend Verification
```cmd
cd "d:\ticket stadium online\frontend"
npm install
npm run build
```

### API Testing
```cmd
curl http://localhost:8000/api/hero-banners
curl http://localhost:8000/api/promotional-offers
```

### Manual Testing Checklist
1. Admin login at http://localhost:5173/admin
2. Navigate to Hero Banners menu item
3. Create new banner with image upload
4. Toggle active/inactive
5. Edit and delete operations
6. Navigate to Promotional Offers
7. Create offer with date range and color
8. Verify validation (valid_until > valid_from)
9. Visit homepage http://localhost:5173/
10. Confirm carousel displays with navigation
11. Confirm offers section shows below hero
12. Test responsive design (resize browser)
13. Test dark mode toggle
14. Verify all images load correctly

## Notes

- Image paths stored as `/uploads/banners/{filename}` and `/uploads/offers/{filename}` in database
- Frontend prepends `http://localhost:8000` to relative paths for display
- No storage:link needed - project uses public/ directory directly
- All admin endpoints require `auth:sanctum` + `admin` middleware
- Public endpoints use throttle:1000,1 (1000 requests per minute)
- FormData automatically sets correct Content-Type for file uploads
- Banner carousel falls back to static hero if no banners exist
- Offers section only displays if offers array has items
- Date validation ensures promotional offers have valid date ranges
- Display order controls sort order (lower numbers first)
- is_active toggle allows hiding content without deletion

## Dependencies Added
- Frontend: `react-slick` (carousel), `slick-carousel` (CSS/assets)

## Files Created/Modified Summary

### Backend Files Created (9)
1. `database/migrations/2024_01_20_000001_create_hero_banners_table.php`
2. `database/migrations/2024_01_20_000002_create_promotional_offers_table.php`
3. `app/Models/HeroBanner.php`
4. `app/Models/PromotionalOffer.php`
5. `app/Http/Controllers/Api/HeroBannerController.php`
6. `app/Http/Controllers/Api/PromotionalOfferController.php`
7. `app/Http/Controllers/Api/Admin/HeroBannerController.php`
8. `app/Http/Controllers/Api/Admin/PromotionalOfferController.php`
9. `database/seeders/HomeContentSeeder.php`

### Backend Files Modified (1)
1. `routes/api.php` - Add 8 new routes (2 public, 6 admin CRUD)

### Frontend Files Created (3)
1. `src/services/homeService.js`
2. `src/pages/admin/HeroBanners.jsx`
3. `src/pages/admin/PromotionalOffers.jsx`

### Frontend Files Modified (4)
1. `src/pages/customer/Home.jsx` - Add carousel and offers section
2. `src/services/adminService.js` - Add hero banner and offer CRUD functions
3. `src/App.jsx` - Add 2 new admin routes
4. `src/layouts/AdminLayout.jsx` - Add 2 new menu items
5. `package.json` - Auto-updated by npm install

## Total: 21 implementation steps
