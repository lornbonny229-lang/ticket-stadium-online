# Homepage CMS - Complete Content Management System ✅

## Overview

I've created a **complete CMS (Content Management System)** for your homepage where **only admins** can control EVERYTHING:
- Hero Banner (images, text, buttons)
- About Section
- Services/Specials Cards
- Menu Items
- Testimonials/Events
- Footer Content
- Any custom sections

---

## What Was Built

### Backend (Laravel)

#### 1. Database Tables

**`homepage_sections`** - For main sections (Hero, About, Footer, etc.)
- `id`
- `section_key` (unique) - hero, about, services, footer, etc.
- `title` - Section title
- `subtitle` - Subtitle text
- `description` - Long description
- `image_path` - Main image
- `content` (JSON) - Flexible content storage
- `buttons` (JSON) - Array of buttons [{text, url, style}]
- `images` (JSON) - Multiple images if needed
- `display_order` - Order of display
- `is_active` - Show/hide toggle
- `timestamps`

**`homepage_items`** - For repeating items (Services, Menu, Testimonials)
- `id`
- `section_type` - services, menu, testimonials, team
- `title` - Item title
- `description` - Item description
- `image_path` - Item image
- `price` - For menu items
- `category` - For grouping
- `link_url` - Link to more info
- `link_text` - Link button text
- `extra_data` (JSON) - Any additional fields
- `display_order` - Order within section
- `is_active` - Show/hide toggle
- `timestamps`

#### 2. Models
- `HomepageSection.php` - Main sections model
- `HomepageItem.php` - Repeating items model

Both have scopes:
- `active()` - Only active items
- `ordered()` - By display_order
- `byKey()` / `byType()` - Filter by section

#### 3. Controllers

**Admin Controllers** (Only for Admin):
- `Admin/HomepageSectionController.php`
  - index() - List all sections
  - show() - Get single section
  - store() - Create new section
  - update() - Update section
  - destroy() - Delete section
  - toggleActive() - Show/hide section

- `Admin/HomepageItemController.php`
  - index() - List all items (filterable by type)
  - show() - Get single item
  - store() - Create new item
  - update() - Update item
  - destroy() - Delete item
  - toggleActive() - Show/hide item

**Public Controller** (For customers):
- `HomepageContentController.php`
  - getSections() - All active sections
  - getSectionByKey($key) - Get specific section
  - getItemsByType($type) - Items of a type
  - getAllContent() - Everything in one call

#### 4. API Routes

**Public Routes** (No authentication):
```
GET /api/homepage/sections - All sections
GET /api/homepage/sections/{key} - Single section by key
GET /api/homepage/items/{type} - Items by type
GET /api/homepage/content - Everything
```

**Admin Routes** (Requires admin login):
```
GET    /api/admin/homepage/sections
POST   /api/admin/homepage/sections
GET    /api/admin/homepage/sections/{id}
POST   /api/admin/homepage/sections/{id}
DELETE /api/admin/homepage/sections/{id}
PUT    /api/admin/homepage/sections/{id}/toggle-active

GET    /api/admin/homepage/items
POST   /api/admin/homepage/items
GET    /api/admin/homepage/items/{id}
POST   /api/admin/homepage/items/{id}
DELETE /api/admin/homepage/items/{id}
PUT    /api/admin/homepage/items/{id}/toggle-active
```

---

## How Admin Controls Everything

### Section Keys (Examples)

Admin can create sections with these keys:
- `hero` - Main hero banner
- `about` - About section
- `services` - Services section header
- `menu` - Menu section header
- `testimonials` - Testimonials header
- `newsletter` - Newsletter signup
- `footer` - Footer content

### Item Types (Examples)

Admin can create items of these types:
- `services` - Service cards
- `menu` - Menu items with prices
- `testimonials` - Customer reviews
- `team` - Team members
- `features` - Feature highlights
- `gallery` - Gallery images

---

## Admin Workflow

### 1. Create Hero Banner Section

**Admin Panel:**
```
Homepage CMS → Sections → Add New

Section Key: hero
Title: Grow Your Business
Subtitle: Elevate Your Brand
Description: We are a creative agency...
Image: [Upload hero image]
Buttons: [
  {text: "Learn More", url: "/about", style: "outline"},
  {text: "Get Started", url: "/contact", style: "solid"}
]
Display Order: 1
Active: Yes
```

**Result:** Hero banner appears on homepage

### 2. Create Service Cards

**Admin Panel:**
```
Homepage CMS → Items → Add New

Section Type: services
Title: Web Design
Description: Beautiful, responsive websites
Image: [Upload service icon/image]
Link URL: /services/web-design
Link Text: Learn More
Display Order: 1
Active: Yes
```

Repeat for each service card.

### 3. Create Menu Items

**Admin Panel:**
```
Homepage CMS → Items → Add New

Section Type: menu
Title: Grilled Chicken
Description: Juicy grilled chicken with herbs
Image: [Upload food photo]
Price: $15.99
Category: Main Course
Display Order: 1
Active: Yes
```

### 4. Control Footer

**Admin Panel:**
```
Homepage CMS → Sections → Add New

Section Key: footer
Title: Stadium Tickets
Description: Your trusted ticket provider
Content: {
  "address": "123 Main St",
  "phone": "+1 234 567 890",
  "email": "info@stadium.com",
  "social": {
    "facebook": "...",
    "twitter": "...",
    "instagram": "..."
  }
}
Active: Yes
```

---

## Installation Steps

### Step 1: Run Migrations

```bash
cd "d:\ticket stadium online\fresh-backend"
php artisan migrate
```

This creates the two new tables.

### Step 2: Create Upload Directories

```bash
mkdir public\uploads\homepage
mkdir public\uploads\homepage\items
```

Or Windows:
```
cd public\uploads
mkdir homepage
cd homepage
mkdir items
```

### Step 3: Seed Sample Data (Optional)

I'll create a seeder for you with sample data.

### Step 4: Clear Cache

```bash
php artisan config:clear
php artisan route:clear
php artisan cache:clear
```

---

## Frontend Integration

### Next Steps:

1. **Create Admin Pages** (React):
   - `admin/HomepageSections.jsx` - Manage sections
   - `admin/HomepageItems.jsx` - Manage items
   - Add to admin menu

2. **Update Customer Homepage** (React):
   - Fetch content from `/api/homepage/content`
   - Render sections dynamically
   - Display items by type

3. **Create Components**:
   - `HeroSection.jsx` - Dynamic hero
   - `ServicesGrid.jsx` - Service cards
   - `MenuSection.jsx` - Menu display
   - `TestimonialsCarousel.jsx` - Reviews
   - `Footer.jsx` - Dynamic footer

---

## Example Usage

### Admin Creates Hero Section

```javascript
// POST /api/admin/homepage/sections
{
  "section_key": "hero",
  "title": "CREATIVE DESIGN",
  "subtitle": "Enigma is a Creative Minimal Style Onepage",
  "image": File, // Upload
  "buttons": [
    {"text": "LEARN MORE", "url": "/about", "style": "outline"},
    {"text": "PURCHASE IT", "url": "/buy", "style": "solid"}
  ],
  "display_order": 1,
  "is_active": true
}
```

### Customer Sees It

```javascript
// GET /api/homepage/sections/hero
{
  "success": true,
  "data": {
    "id": 1,
    "section_key": "hero",
    "title": "CREATIVE DESIGN",
    "subtitle": "Enigma is a Creative Minimal Style Onepage",
    "image_path": "/uploads/homepage/hero.jpg",
    "buttons": [...]
  }
}
```

### Homepage Component Renders It

```jsx
<HeroSection 
  title={heroData.title}
  subtitle={heroData.subtitle}
  image={heroData.image_path}
  buttons={heroData.buttons}
/>
```

---

## Image Upload

**Admin uploads image:**
- Max size: 2MB
- Formats: jpg, jpeg, png, gif, webp
- Stored in: `public/uploads/homepage/` or `public/uploads/homepage/items/`
- Returns path: `/uploads/homepage/filename.jpg`

**Frontend displays:**
```jsx
<img src={`${API_URL}${imagePath}`} alt={title} />
```

---

## Features

### ✅ Admin Can Control:
1. **Hero Banner**
   - Background image
   - Title text
   - Subtitle text
   - Multiple buttons (text, links, styles)
   - Show/hide

2. **About Section**
   - Title
   - Description
   - Images (single or multiple)
   - Content blocks

3. **Services/Specials**
   - Create unlimited service cards
   - Each with image, title, description
   - Links to detail pages
   - Reorder cards

4. **Menu Items**
   - Title, description, price
   - Category grouping
   - Images
   - Show/hide items

5. **Testimonials/Events**
   - Customer reviews
   - Event photos
   - Author/date info

6. **Footer**
   - Company info
   - Contact details
   - Social media links
   - Legal links

### ✅ Admin Features:
- Add/Edit/Delete any section
- Upload images
- Toggle active/inactive
- Reorder items (drag & drop ready)
- Preview before publishing
- Flexible content with JSON fields

### ✅ Security:
- Only admins can access management routes
- Staff cannot manage homepage
- Customers cannot manage homepage
- Routes protected with `auth:sanctum` + `admin` middleware

---

## Database Schema

```sql
-- Sections Table
CREATE TABLE homepage_sections (
  id BIGINT PRIMARY KEY,
  section_key VARCHAR(255) UNIQUE,
  title VARCHAR(255),
  subtitle TEXT,
  description TEXT,
  image_path VARCHAR(255),
  content JSON,
  buttons JSON,
  images JSON,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Items Table
CREATE TABLE homepage_items (
  id BIGINT PRIMARY KEY,
  section_type VARCHAR(255),
  title VARCHAR(255),
  description TEXT,
  image_path VARCHAR(255),
  price VARCHAR(255),
  category VARCHAR(255),
  link_url VARCHAR(255),
  link_text VARCHAR(255),
  extra_data JSON,
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT 1,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## Next: Frontend Admin Pages

I'll create the admin pages next so you can:
1. Login as admin
2. Go to Homepage CMS
3. Click "Add Hero Banner"
4. Upload image, add text, buttons
5. Save
6. See it live on homepage

Would you like me to create the admin frontend pages now?

---

## Quick Start Commands

```bash
# 1. Run migrations
cd "d:\ticket stadium online\fresh-backend"
php artisan migrate

# 2. Create upload folders
mkdir public\uploads\homepage
mkdir public\uploads\homepage\items

# 3. Clear cache
php artisan config:clear
php artisan route:clear

# 4. Restart server
php artisan serve
```

---

## Status

✅ Backend Complete:
- Migrations created
- Models created
- Controllers created (admin + public)
- Routes added
- Image upload ready
- Full CRUD operations

⏳ Frontend Needed:
- Admin management pages
- Customer homepage update
- Dynamic components

**Ready to create admin frontend pages!** 🚀
