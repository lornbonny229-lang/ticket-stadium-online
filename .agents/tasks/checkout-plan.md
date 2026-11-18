# Implementation Plan: Stadium Ticket Checkout System

## Overview
This plan implements a complete checkout flow for the stadium ticket booking system, fixing 4 critical bugs and adding missing backend/frontend features for a production-ready booking experience.

## Root Cause Analysis

### Bug 1: Logout 500 Error
**Location**: `fresh-backend/routes/api.php` line 21  
**Root Cause**: POST /auth/logout route is defined outside auth:sanctum middleware group, so `$request->user()` in AuthController::logout returns null, causing 500 when trying to call `->currentAccessToken()`.  
**Fix**: Move the logout route inside the `auth:sanctum` middleware group.

### Bug 2: Events Page Infinite Refresh
**Location**: `frontend/src/pages/customer/Events.jsx` lines 49-52  
**Root Cause**: `useEffect` has `pagination.currentPage` as dependency. The `fetchEvents` function calls `setPagination` which creates a new pagination object, changing the object identity, triggering useEffect again in an infinite loop.  
**Fix**: The code already has a check `if (totalPages !== pagination.totalPages)` before calling setPagination, but it still creates a new object. Better fix: extract currentPage and totalPages as separate state variables, or use useCallback/useMemo to stabilize pagination object identity.

### Bug 3: EventForm events.find Error
**Location**: `frontend/src/pages/admin/EventForm.jsx` line 69-74  
**Root Cause**: The admin `getEvents()` function calls `/admin/events` which returns `{success: true, data: [...]}` (direct array), not paginated `{data: {data: [...]}}`. EventForm tries multiple fallback checks but the logic expects to extract an array and call `.find()` on it. The response structure is `eventData.data = [...]` (array) but the code structure expects pagination.  
**Fix**: Change extraction logic to `const events = eventData?.data || [];` after checking if it's an array.

### Bug 4: Available Seats 404
**Location**: `fresh-backend/routes/api.php` line 26  
**Root Cause**: The route `/api/events/{id}/available-seats` is defined and EventController::getAvailableSeats exists. The 404 might be caused by: (a) bad event ID, (b) the event has no stadium/seats, causing a 500 that appears as 404, or (c) route parameter mismatch.  
**Fix**: Add better error handling in EventController::getAvailableSeats to return empty array if event has no stadium, and ensure the route works for all valid event IDs.

## Implementation Order

### Phase 1: Backend Fixes and Enhancements (FEAT-001 + FEAT-002)
1. Bug fixes first (logout, available-seats)
2. Database migrations (booking_number, fees)
3. Controller enhancements (calculations, codes)

### Phase 2: Frontend Fixes and Enhancements (FEAT-001 + FEAT-003)
1. Bug fixes (Events.jsx, EventForm.jsx)
2. Checkout flow enhancements
3. New BookingSuccess component
4. Integration testing

---

## Detailed Implementation Steps

### BACKEND

- [ ] 1. Fix logout 500 error in routes/api.php  
      Move `Route::post('/auth/logout', [AuthController::class, 'logout']);` from line 21 (public section) to inside the `Route::middleware('auth:sanctum')->group()` block (after line 27).  
      Files: `fresh-backend/routes/api.php`  
      Verify: `curl -X POST http://localhost:8000/api/auth/logout -H "Authorization: Bearer {token}"` returns 200, not 500.

- [ ] 2. Create migration for booking_number column  
      Create `fresh-backend/database/migrations/2024_01_02_000001_add_booking_number_to_bookings.php`.  
      Add `booking_number` string(50) unique nullable column to bookings table.  
      Include up() logic to generate booking_numbers for existing records: `DB::table('bookings')->get()->each(fn($b) => DB::table('bookings')->where('id', $b->id)->update(['booking_number' => 'BK-'.date('Y').'-'.str_pad($b->id,4,'0',STR_PAD_LEFT)]));`  
      Then alter column to non-nullable.  
      Files: `fresh-backend/database/migrations/2024_01_02_000001_add_booking_number_to_bookings.php`  
      Verify: `php artisan migrate` runs successfully.

- [ ] 3. Create migration for payment fees  
      Create `fresh-backend/database/migrations/2024_01_02_000002_add_fees_to_payments.php`.  
      Add `service_fee` decimal(10,2) default 0 and `tax_amount` decimal(10,2) default 0 to payments table.  
      Files: `fresh-backend/database/migrations/2024_01_02_000002_add_fees_to_payments.php`  
      Verify: `php artisan migrate` runs successfully.

- [ ] 4. Update Booking model  
      Add `'booking_number'` to `$fillable` array in `fresh-backend/app/Models/Booking.php`.  
      Files: `fresh-backend/app/Models/Booking.php`  
      Verify: Model loads without error.

- [ ] 5. Update Payment model  
      Add `'service_fee'` and `'tax_amount'` to `$fillable` array in `fresh-backend/app/Models/Payment.php`.  
      Files: `fresh-backend/app/Models/Payment.php`  
      Verify: Model loads without error.

- [ ] 6. Update BookingController::store to generate booking_number  
      After `$booking = Booking::create([...]);` (line ~67), add:  
      ```php
      $bookingNumber = 'BK-' . date('Y') . '-' . str_pad($booking->id, 4, '0', STR_PAD_LEFT);
      $booking->update(['booking_number' => $bookingNumber]);
      ```  
      Files: `fresh-backend/app/Http/Controllers/Api/BookingController.php`  
      Verify: POST /api/bookings returns booking with booking_number field.

- [ ] 7. Update PaymentController::process to calculate fees  
      After loading `$booking` (line ~37), before creating payment, add:  
      ```php
      $serviceFee = round($booking->total_amount * 0.05, 2);
      $taxAmount = round($booking->total_amount * 0.03, 2);
      $finalAmount = $booking->total_amount + $serviceFee + $taxAmount;
      ```  
      Update `Payment::updateOrCreate` call to include:  
      ```php
      'amount' => $finalAmount,
      'service_fee' => $serviceFee,
      'tax_amount' => $taxAmount,
      ```  
      Change ticket code prefix from 'TKT-' to 'STD-' (line ~55): `$ticketCode = 'STD-' . str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);`  
      Files: `fresh-backend/app/Http/Controllers/Api/PaymentController.php`  
      Verify: POST /api/payments/process returns payment with service_fee, tax_amount, and amount = total + fees. Ticket has ticket_code starting with STD-.

- [ ] 8. Fix EventController::getAvailableSeats error handling  
      In `fresh-backend/app/Http/Controllers/Api/EventController.php`, method `getAvailableSeats` (line ~77), wrap the seat fetching in try-catch and return empty array if event has no stadium:  
      ```php
      if (!$event->stadium) {
          return response()->json(['success' => true, 'data' => ['seats' => [], 'event' => $event]]);
      }
      ```  
      Files: `fresh-backend/app/Http/Controllers/Api/EventController.php`  
      Verify: GET /api/events/{id}/available-seats returns 200 with empty seats array if event has no stadium.

### FRONTEND

- [ ] 9. Fix Events.jsx infinite refresh  
      In `frontend/src/pages/customer/Events.jsx`, change the pagination state management.  
      Option A: Split pagination into separate state vars: `const [currentPage, setCurrentPage] = useState(1); const [totalPages, setTotalPages] = useState(1);`  
      Option B: In fetchEvents (line ~129), only call setPagination if totalPages value differs AND use functional update to avoid creating new object unnecessarily.  
      Recommended: Option A for cleaner code.  
      Update useEffect dependency from `pagination.currentPage` to `currentPage`.  
      Files: `frontend/src/pages/customer/Events.jsx`  
      Verify: Navigate to /events?page=1 in browser, check Network tab for only 1 /api/events call, not repeated calls.

- [ ] 10. Fix EventForm.jsx events.find error  
      In `frontend/src/pages/admin/EventForm.jsx` line 69-74, change the extraction logic to:  
      ```javascript
      let events = [];
      if (eventData?.data && Array.isArray(eventData.data)) {
          events = eventData.data;
      }
      ```  
      Remove the complex fallback checks that expect pagination structure.  
      Files: `frontend/src/pages/admin/EventForm.jsx`  
      Verify: Navigate to /admin/events, click Edit on an event - form populates without console error.

- [ ] 11. Enhance Checkout.jsx with complete booking summary  
      In `frontend/src/pages/customer/Checkout.jsx`:  
      - Add Section 1: Event Information (image, name, stadium.stadium_name, event_date, start_time) from booking context or location state.  
      - Section 2: Selected seats list with seat.section, seat.seat_number, seat.seat_type, price per seat.  
      - Section 3: Booking summary table: Subtotal (sum of seat prices), Service Fee (5% of subtotal), Tax (3% of subtotal), Total Amount.  
      - Section 4: Customer info form (name, email, phone) pre-filled from `useAuth().user`.  
      - Section 5: Payment method selection - radio buttons for ABA Pay, KHQR, Wing, ACLEDA, Visa/MasterCard. Store in state `paymentMethod`.  
      - Terms checkbox with state `agreedToTerms`.  
      - 'Confirm Booking' button: validate form, call `POST /api/bookings` with `{event_id, seat_ids}`, on success navigate to `/payment/${bookingId}` with state `{booking, paymentMethod}`.  
      Files: `frontend/src/pages/customer/Checkout.jsx`  
      Verify: Checkout page displays all sections, customer info auto-filled, can select payment method and create booking.

- [ ] 12. Enhance Payment.jsx with QR simulation and confirm payment  
      In `frontend/src/pages/customer/Payment.jsx`:  
      - Retrieve booking from location state or fetch via `GET /api/bookings/{bookingId}`.  
      - Display booking summary: event name, seats, total with fees.  
      - Display selected payment method from location state.  
      - Show simulated QR code using `qrcode.react`: `<QRCodeSVG value={bookingId.toString()} size={200} />`.  
      - 'Confirm Payment' button: call `POST /api/payments/process` with `{booking_id, payment_method}`, on success navigate to `/booking-success/${bookingId}`.  
      Files: `frontend/src/pages/customer/Payment.jsx`  
      Verify: Payment page shows QR code, booking summary, confirm button processes payment.

- [ ] 13. Create BookingSuccess.jsx component  
      Create `frontend/src/pages/customer/BookingSuccess.jsx`:  
      - Fetch booking via `GET /api/bookings/{bookingId}` to get booking_number, ticket info.  
      - Display: Success icon (✅), "Booking Successful" heading.  
      - Show Booking Number: `booking.booking_number` (BK-YYYY-####).  
      - Show Ticket Code: `booking.ticket.ticket_code` (STD-######).  
      - Show Payment Status: "Paid".  
      - Buttons: "Download PDF Ticket" (call `GET /api/tickets/{bookingId}/download` and trigger browser download), "View Ticket" (navigate to `/tickets`), "Go To My Bookings" (navigate to `/bookings`).  
      Files: `frontend/src/pages/customer/BookingSuccess.jsx`  
      Verify: Success page displays booking_number and ticket_code, download button triggers API call.

- [ ] 14. Add BookingSuccess route to App.jsx  
      In `frontend/src/App.jsx`, add route inside protected customer routes section:  
      ```jsx
      <Route
        path="/booking-success/:bookingId"
        element={
          <ProtectedRoute>
            <BookingSuccess />
          </ProtectedRoute>
        }
      />
      ```  
      Import BookingSuccess at top.  
      Files: `frontend/src/App.jsx`  
      Verify: Route /booking-success/:bookingId is accessible when logged in.

- [ ] 15. Update BookingHistory.jsx to display booking_number  
      In `frontend/src/pages/customer/BookingHistory.jsx`, add a column to the bookings table for Booking Number displaying `booking.booking_number`.  
      Files: `frontend/src/pages/customer/BookingHistory.jsx`  
      Verify: /bookings page shows booking_number column.

- [ ] 16. Update Tickets.jsx to display ticket_code and booking_number  
      In `frontend/src/pages/customer/Tickets.jsx`, display `ticket.ticket_code` and `ticket.booking.booking_number` in the ticket card/list.  
      Files: `frontend/src/pages/customer/Tickets.jsx`  
      Verify: /tickets page shows both ticket_code and booking_number.

- [ ] 17. Update paymentService.js to accept payment_method  
      In `frontend/src/services/paymentService.js`, ensure `processPayment` function accepts `bookingId` and `paymentMethod` parameters and sends both to API.  
      Files: `frontend/src/services/paymentService.js`  
      Verify: Payment service sends correct payload.

- [ ] 18. Verify SeatSelection.jsx navigation  
      Check `frontend/src/pages/customer/SeatSelection.jsx` to ensure it navigates to `/checkout` with selected seats stored in BookingContext or passed via location state.  
      Files: `frontend/src/pages/customer/SeatSelection.jsx`  
      Verify: Selecting seats and clicking 'Proceed to Checkout' navigates to /checkout with seats available.

---

## API Contract

### Modified Endpoints

#### POST /api/auth/logout (now requires auth)
**Request**: Bearer token in Authorization header  
**Response 200**:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### POST /api/bookings
**Request**:
```json
{
  "event_id": 1,
  "seat_ids": [1, 2, 3]
}
```
**Response 201**:
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "event_id": 1,
    "booking_number": "BK-2026-0001",
    "booking_date": "2026-01-10T10:00:00.000000Z",
    "total_amount": "60.00",
    "booking_status": "pending",
    "bookingDetails": [...],
    "event": {...}
  }
}
```

#### POST /api/payments/process
**Request**:
```json
{
  "booking_id": 1,
  "payment_method": "KHQR"
}
```
**Response 200**:
```json
{
  "success": true,
  "message": "Payment processed successfully",
  "data": {
    "booking": {
      "id": 1,
      "booking_number": "BK-2026-0001",
      "booking_status": "confirmed",
      "total_amount": "60.00",
      "payment": {
        "id": 1,
        "amount": "64.80",
        "service_fee": "3.00",
        "tax_amount": "1.80",
        "payment_status": "completed",
        "payment_method": "KHQR"
      },
      "ticket": {
        "id": 1,
        "ticket_code": "STD-123456",
        "qr_code": "{...}"
      }
    }
  }
}
```

#### GET /api/events/{id}/available-seats
**Response 200**:
```json
{
  "success": true,
  "data": {
    "seats": [
      {
        "id": 1,
        "section": "VIP",
        "seat_number": "A01",
        "seat_type": "VIP",
        "is_available": true
      }
    ],
    "event": {...}
  }
}
```

---

## Migration Strategy

1. Run backend migrations: `cd fresh-backend && php artisan migrate`
2. Migrations will:
   - Add `booking_number` to existing bookings (auto-generated)
   - Add `service_fee` and `tax_amount` to payments (default 0 for existing)
3. Existing bookings will have booking_numbers generated: BK-YYYY-0001, BK-YYYY-0002, etc
4. Existing payments will have service_fee=0 and tax_amount=0 (acceptable for legacy data)
5. New bookings/payments will have correct calculations

---

## Verification Commands

### Backend
```bash
cd "d:\ticket stadium online\fresh-backend"
php artisan migrate
php artisan serve
```

### Frontend
```bash
cd "d:\ticket stadium online\frontend"
npm run dev
```

### Manual Testing
1. Open http://localhost:5173
2. Login as customer@stadium.com / password
3. Navigate to /events, select an event
4. Click on event → 'Select Seats' → choose seats → 'Proceed to Checkout'
5. Verify checkout page shows all required sections
6. Fill payment method, agree to terms, click 'Confirm Booking'
7. On payment page, verify QR code and summary, click 'Confirm Payment'
8. On success page, verify booking_number (BK-YYYY-####) and ticket_code (STD-######)
9. Click 'Go To My Bookings', verify bookings list shows booking_number
10. Navigate to /tickets, verify tickets show ticket_code
11. Click logout, verify no 500 error
12. Login as admin@stadium.com / password
13. Navigate to /admin/events, click Edit on an event, verify form populates without error
14. Navigate to /events?page=1, check browser Network tab for no infinite refresh

---

## Blockers and Assumptions

**Blockers**: None identified. All dependencies exist.

**Assumptions**:
1. SQLite database at `fresh-backend/database/database.sqlite` is accessible and writable
2. Laravel server runs on port 8000, Vite dev server on port 5173
3. Auth tokens work correctly (Sanctum configured)
4. Existing BookingContext stores selected seats for checkout flow
5. No QR code generation library on backend (simplesoftwareio/simple-qrcode) - using JSON string for qr_code field, frontend generates visual QR with qrcode.react
6. Payment is simulated - no actual payment gateway integration
7. PDF download will return JSON ticket data (actual PDF generation not implemented)

**Trade-offs**:
- Service fee and tax calculated on backend at payment time, not at booking creation. This keeps booking total_amount as pure ticket price sum, fees added only when paying.
- Existing bookings get auto-generated booking_numbers in migration. They follow sequential pattern based on ID.
- Ticket code changed from TKT- to STD- prefix. Existing tickets keep TKT- prefix.

---

## File Summary

### Files to Create (2)
- `fresh-backend/database/migrations/2024_01_02_000001_add_booking_number_to_bookings.php`
- `fresh-backend/database/migrations/2024_01_02_000002_add_fees_to_payments.php`
- `frontend/src/pages/customer/BookingSuccess.jsx`

### Files to Modify (13)
- `fresh-backend/routes/api.php`
- `fresh-backend/app/Models/Booking.php`
- `fresh-backend/app/Models/Payment.php`
- `fresh-backend/app/Http/Controllers/Api/BookingController.php`
- `fresh-backend/app/Http/Controllers/Api/PaymentController.php`
- `fresh-backend/app/Http/Controllers/Api/EventController.php`
- `frontend/src/App.jsx`
- `frontend/src/pages/customer/Events.jsx`
- `frontend/src/pages/customer/Checkout.jsx`
- `frontend/src/pages/customer/Payment.jsx`
- `frontend/src/pages/customer/BookingHistory.jsx`
- `frontend/src/pages/customer/Tickets.jsx`
- `frontend/src/pages/admin/EventForm.jsx`
- `frontend/src/services/paymentService.js`

---

**Total Steps**: 18  
**Estimated Completion**: Sequential implementation, ~2-3 hours for experienced developer  
**Risk Level**: Low - all changes are additive or bug fixes, no destructive operations
