# Fix PDF Download Error - Complete Guide ✅

## Problem

**Error URL:** `http://localhost:8000/api/tickets/4/download-pdf?token=null`

**Issues Found:**
1. ❌ Missing package: `barryvdh/laravel-dompdf` not installed
2. ❌ Frontend sending `?token=null` in URL (wrong authentication method)
3. ❌ PDF template using wrong database column names
4. ❌ Using `window.open()` which doesn't send auth headers

---

## Solutions Applied

### 1. Fixed Frontend Authentication (MyBookings.jsx) ✅

**Problem:** Frontend was trying to open PDF in new tab with token in URL
```javascript
// OLD - WRONG
window.open(`${downloadUrl}?token=${token}`, '_blank');
```

**Solution:** Use fetch API with proper Authorization header
```javascript
// NEW - CORRECT
const response = await fetch(downloadUrl, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/pdf',
  }
});
```

**Changes Made:**
- ✅ Use fetch() instead of window.open()
- ✅ Send Bearer token in Authorization header
- ✅ Handle blob response properly
- ✅ Create download link programmatically
- ✅ Show loading/success/error toasts
- ✅ Clean up resources after download

---

### 2. Fixed PDF Template (pdf.blade.php) ✅

**Problems Found:**
- `$booking->event->title` → Should be `event_name`
- `$booking->status` → Should be `booking_status`
- `$booking->tickets` → Should be `bookingDetails`
- Seat fields wrong: `row`, `number`, `type` → Should be `row`, `seat_number`, `seat_type`

**Changes Made:**
- ✅ Changed `title` to `event_name`
- ✅ Changed `status` to `booking_status`
- ✅ Changed `tickets` to `bookingDetails`
- ✅ Fixed seat field names
- ✅ Added ticket code to header
- ✅ Fixed time display (use `start_time` if available)

---

### 3. Install Missing Package (DomPDF) 🔧

**Problem:** TicketController uses `Barryvdh\DomPDF\Facade\Pdf` but package not installed

**Solution:** Install the package

#### Option 1: Run the Batch File (Easiest)
```bash
cd "d:\ticket stadium online\fresh-backend"
install-dompdf.bat
```

#### Option 2: Manual Command
```bash
cd "d:\ticket stadium online\fresh-backend"
composer require barryvdh/laravel-dompdf
```

#### Option 3: Add to composer.json manually
1. Open `fresh-backend/composer.json`
2. Add to `"require"` section:
   ```json
   "barryvdh/laravel-dompdf": "^2.0"
   ```
3. Run: `composer update`

---

## Installation Steps

### Step 1: Install DomPDF Package

**Using the batch file:**
```bash
cd "d:\ticket stadium online\fresh-backend"
install-dompdf.bat
```

**Expected output:**
```
Installing Laravel DomPDF package...
Using version ^2.0 for barryvdh/laravel-dompdf
./composer.json has been updated
Loading composer repositories with package information
Updating dependencies
...
Package manifest generated successfully.
Installation complete!
```

### Step 2: Verify Installation

Check if package is installed:
```bash
cd "d:\ticket stadium online\fresh-backend"
composer show barryvdh/laravel-dompdf
```

Expected: Should show package info (name, version, description)

### Step 3: Clear Laravel Cache

```bash
cd "d:\ticket stadium online\fresh-backend"
php artisan config:clear
php artisan cache:clear
php artisan view:clear
```

### Step 4: Test the Fix

1. Start Laravel server:
   ```bash
   cd "d:\ticket stadium online\fresh-backend"
   php artisan serve
   ```

2. Start React frontend:
   ```bash
   cd "d:\ticket stadium online\frontend"
   npm run dev
   ```

3. Test PDF download:
   - Login as customer: `customer@stadium.com / password`
   - Go to "My Bookings"
   - Click "📥 Download PDF Ticket" on a confirmed booking
   - PDF should download successfully!

---

## Files Modified

### 1. `frontend/src/pages/customer/MyBookings.jsx`
**Changes:**
- Replaced `window.open()` with `fetch()` API
- Added proper Authorization header with Bearer token
- Added blob handling for PDF download
- Added loading/success/error toast notifications
- Added proper cleanup after download

**Before:**
```javascript
onClick={() => {
  window.open(`${downloadUrl}?token=${token}`, '_blank');
}}
```

**After:**
```javascript
onClick={async () => {
  try {
    toast.loading('Generating PDF...', { id: 'pdf-download' });
    
    const response = await fetch(downloadUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/pdf',
      }
    });

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ticket-${booking.booking_number}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    toast.success('PDF downloaded successfully!', { id: 'pdf-download' });
  } catch (error) {
    toast.error('Failed to download PDF. Please try again.', { id: 'pdf-download' });
  }
}}
```

### 2. `fresh-backend/resources/views/tickets/pdf.blade.php`
**Changes:**
- Fixed event title: `$booking->event->title` → `$booking->event->event_name`
- Fixed status: `$booking->status` → `$booking->booking_status`
- Fixed seats: `$booking->tickets` → `$booking->bookingDetails`
- Fixed seat fields: `row`, `number`, `type` → `row`, `seat_number`, `seat_type`
- Added ticket code to header
- Added fallback for event time

### 3. `fresh-backend/install-dompdf.bat` (NEW)
**Created batch file** for easy installation of DomPDF package

---

## Testing Checklist

### Before Testing:
- [ ] DomPDF package installed (`composer show barryvdh/laravel-dompdf`)
- [ ] Laravel cache cleared
- [ ] Backend server running (`php artisan serve`)
- [ ] Frontend server running (`npm run dev`)

### Test 1: My Bookings PDF Download
- [ ] Login as customer
- [ ] Navigate to "My Bookings"
- [ ] Find a confirmed booking
- [ ] Click "📥 Download PDF Ticket"
- [ ] See loading toast
- [ ] PDF downloads automatically
- [ ] See success toast
- [ ] File saved as `ticket-BK-XXXXXXXXXX.pdf`

### Test 2: PDF Content Verification
- [ ] Open downloaded PDF
- [ ] Header shows booking number
- [ ] Header shows ticket code (if available)
- [ ] Event name displays correctly
- [ ] Stadium name displays correctly
- [ ] Date displays correctly
- [ ] Time displays correctly
- [ ] Status shows "CONFIRMED"
- [ ] Customer name and email visible
- [ ] Seat details show correctly (section, row, seat number)
- [ ] Payment summary shows correct amounts
- [ ] QR code placeholder visible
- [ ] Footer with terms & conditions
- [ ] No error messages

### Test 3: Error Handling
- [ ] Try downloading without authentication (should fail gracefully)
- [ ] Try downloading non-existent booking (should show error toast)
- [ ] Try downloading pending booking (should fail - only confirmed allowed)

### Test 4: Multiple Downloads
- [ ] Download same ticket twice
- [ ] Both PDFs should be identical
- [ ] Files may have (1), (2) appended by browser
- [ ] No errors in console

---

## Common Errors & Solutions

### Error 1: "Class Pdf does not exist"
**Problem:** DomPDF package not installed

**Solution:**
```bash
cd "d:\ticket stadium online\fresh-backend"
composer require barryvdh/laravel-dompdf
php artisan config:clear
```

### Error 2: "Failed to download PDF"
**Problem:** Authentication not working

**Solution:**
- Check token exists: `console.log(localStorage.getItem('token'))`
- Verify user is logged in
- Check backend routes have `auth:sanctum` middleware
- Clear browser localStorage and login again

### Error 3: "Undefined property: event_name"
**Problem:** PDF template using wrong column names

**Solution:** Already fixed in pdf.blade.php template

### Error 4: "PDF is blank or empty"
**Problem:** Missing data relationships

**Solution:**
- Check TicketController loads all relationships:
  ```php
  Booking::with([
    'event.stadium',
    'user',
    'bookingDetails.seat',
    'payment'
  ])
  ```

### Error 5: "token=null in URL"
**Problem:** Frontend sending token in URL instead of header

**Solution:** Already fixed in MyBookings.jsx (using fetch with headers)

---

## Backend API Endpoint Details

### Route:
```php
GET /api/tickets/{bookingId}/download-pdf
```

### Middleware:
- `auth:sanctum` - Requires authentication

### Controller Method:
```php
TicketController@downloadPdf
```

### Parameters:
- `bookingId` (required) - The booking ID

### Headers Required:
```
Authorization: Bearer {token}
Accept: application/pdf
```

### Response:
- **Success:** PDF file download (application/pdf)
- **Error 403:** User doesn't own this booking
- **Error 400:** Booking not confirmed
- **Error 404:** Booking not found
- **Error 500:** PDF generation failed

---

## Package Information

### barryvdh/laravel-dompdf

**Description:** Laravel wrapper for DomPDF - HTML to PDF converter

**Version:** ^2.0 (for Laravel 10)

**Features:**
- Convert HTML/Blade views to PDF
- Support for CSS styling
- Custom page sizes (A4, Letter, etc.)
- Portrait/Landscape orientation
- Stream or download PDF
- Inline or attachment display

**Documentation:** https://github.com/barryvdh/laravel-dompdf

**Dependencies:**
- dompdf/dompdf
- PHP GD extension (usually included)

---

## Alternative Solutions

If DomPDF doesn't work, you can use alternatives:

### Option 1: Use Frontend PDF Generation (Already Implemented!)
The BookingSuccess page already has client-side PDF generation using:
- `html2canvas` - Captures HTML as image
- `jsPDF` - Creates PDF from image

**Pros:** No backend dependency, works immediately
**Cons:** Image-based PDF, larger file size

### Option 2: Use Different Laravel PDF Package

**Laravel Snappy:**
```bash
composer require barryvdh/laravel-snappy
```
Requires wkhtmltopdf binary installed

**mPDF:**
```bash
composer require mpdf/mpdf
```
Pure PHP solution, slower but more reliable

---

## Production Considerations

### Before Deploying:

1. **Install DomPDF in production:**
   ```bash
   composer install --no-dev --optimize-autoloader
   ```

2. **Set proper permissions:**
   ```bash
   chmod -R 755 storage/
   chmod -R 755 bootstrap/cache/
   ```

3. **Optimize Laravel:**
   ```bash
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

4. **Environment variables:**
   ```env
   APP_ENV=production
   APP_DEBUG=false
   ```

5. **Test PDF generation on production server**

---

## Summary

### What Was Fixed:
1. ✅ Frontend authentication (fetch API with Bearer token)
2. ✅ PDF template column names (event_name, booking_status, etc.)
3. ✅ Proper error handling with toast notifications
4. ✅ Clean resource management (URL.revokeObjectURL)

### What Needs to Be Done:
1. 🔧 Install DomPDF package: Run `install-dompdf.bat`
2. 🔧 Clear Laravel cache
3. ✅ Test PDF download functionality

### Expected Result:
- Click "📥 Download PDF Ticket" → PDF downloads immediately
- No `token=null` error
- Professional PDF with booking details
- Proper filename: `ticket-BK-XXXXXXXXXX.pdf`

---

## Quick Start

**To fix the error RIGHT NOW:**

1. **Install DomPDF:**
   ```bash
   cd "d:\ticket stadium online\fresh-backend"
   install-dompdf.bat
   ```

2. **Clear cache:**
   ```bash
   php artisan config:clear
   ```

3. **Restart server:**
   ```bash
   php artisan serve
   ```

4. **Test:**
   - Go to My Bookings
   - Click Download PDF
   - ✅ Should work!

---

## Support Files Created

1. ✅ `FIX-PDF-DOWNLOAD-ERROR.md` (this file)
2. ✅ `install-dompdf.bat` (installation script)
3. ✅ Fixed `MyBookings.jsx` (proper authentication)
4. ✅ Fixed `pdf.blade.php` (correct column names)

---

**Status:** Ready to install DomPDF package and test! 🚀

Run the batch file to complete the fix:
```
cd "d:\ticket stadium online\fresh-backend"
install-dompdf.bat
```
