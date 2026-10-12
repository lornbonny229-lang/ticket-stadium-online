# Test All User Flows - Complete Guide

## 🚀 Quick Start
1. Make sure both servers are running (Backend: 8000, Frontend: 5174)
2. Open browser: http://localhost:5174
3. Follow the test flows below

---

## 👔 ADMIN FLOW - Full System Access

### Login as Admin
- **URL:** http://localhost:5174/login
- **Email:** admin@stadium.com
- **Password:** password
- **Expected:** Redirect to `/admin` (Admin Dashboard)

### Admin Features to Test
1. **Dashboard** (`/admin`)
   - ✅ View statistics (users, events, bookings, revenue)
   - ✅ See charts (monthly revenue, bookings)
   - ✅ Recent bookings table

2. **Stadiums** (`/admin/stadiums`)
   - ✅ List all stadiums
   - ✅ Create new stadium
   - ✅ Edit stadium
   - ✅ Delete stadium

3. **Events** (`/admin/events`)
   - ✅ List all events
   - ✅ Create new event (with image upload)
   - ✅ Edit event
   - ✅ Delete event
   - ✅ Filter by status

4. **Seats** (`/admin/seats`)
   - ✅ Select stadium
   - ✅ Generate seats for stadium
   - ✅ Set section, type, rows, seats per row

5. **Bookings** (`/admin/bookings`)
   - ✅ View all bookings
   - ✅ Search bookings
   - ✅ Filter by status
   - ✅ Update booking status
   - ✅ Process refunds

6. **Users** (`/admin/users`)
   - ✅ List all users
   - ✅ Search users
   - ✅ Edit user details
   - ✅ Block/Unblock users
   - ✅ Change user role

7. **Reports** (`/admin/reports`)
   - ✅ View daily reports
   - ✅ View monthly reports
   - ✅ Event performance
   - ✅ Export reports

---

## 👨‍💼 STAFF FLOW - Limited Access

### Login as Staff
- **URL:** http://localhost:5174/login
- **Email:** staff@stadium.com
- **Password:** password
- **Expected:** Redirect to `/staff` (Staff Dashboard)

### Staff Features to Test
1. **Dashboard** (`/staff`)
   - ✅ View today's stats
   - ✅ Quick action buttons
   - ✅ Staff-specific green theme

2. **Manage Bookings** (`/staff/bookings`) - 🚧 Placeholder
   - View and manage customer bookings
   - Update booking status

3. **Verify Tickets** (`/staff/verify`) - 🚧 Placeholder
   - Scan ticket QR code
   - Verify ticket validity

4. **Check-In** (`/staff/checkin`) - 🚧 Placeholder
   - Check in visitors
   - Mark attendance

5. **View Payments** (`/staff/payments`) - 🚧 Placeholder
   - View payment records
   - Process refunds (with approval)

### Staff Restrictions
- ❌ Cannot access `/admin/*` routes
- ❌ Cannot manage stadiums
- ❌ Cannot manage users
- ❌ Cannot delete events
- ✅ Can view and manage bookings
- ✅ Can verify tickets

---

## 👤 CUSTOMER FLOW - Public + Booking

### Login as Customer
- **URL:** http://localhost:5174/login
- **Email:** customer@stadium.com (or john@example.com)
- **Password:** password
- **Expected:** Redirect to `/` (Home Page)

### Customer Features to Test

#### 1. **Home Page** (`/`)
- ✅ View hero section
- ✅ See featured events
- ✅ Browse upcoming events
- ✅ Dynamic animations and effects

#### 2. **Events Page** (`/events`)
- ✅ List all events
- ✅ Search events by name
- ✅ Filter by stadium
- ✅ Filter by date
- ✅ Filter by status
- ✅ Pagination
- ✅ Click event card to view details

#### 3. **Event Details** (`/events/:id`)
- ✅ View event information
- ✅ See stadium details
- ✅ Check ticket price
- ✅ View available seats count
- ✅ Click "Book Tickets" button

#### 4. **Seat Selection** (`/events/:id/seats`)
- ✅ View stadium layout
- ✅ Select seats (click to toggle)
- ✅ See selected seats count
- ✅ See total price
- ✅ Continue to checkout

#### 5. **Checkout** (`/checkout`)
- ✅ Review booking details
- ✅ See selected seats
- ✅ See total amount
- ✅ Confirm booking

#### 6. **Payment** (`/payment/:bookingId`)
- ✅ Enter payment details
- ✅ Choose payment method
- ✅ Complete payment
- ✅ Redirect to tickets page

#### 7. **Tickets** (`/tickets`)
- ✅ View all purchased tickets
- ✅ See ticket QR code
- ✅ Download ticket PDF
- ✅ See booking status

#### 8. **Booking History** (`/bookings`)
- ✅ View all bookings
- ✅ Filter by status
- ✅ See booking details
- ✅ Cancel booking (if allowed)

#### 9. **Profile** (`/profile`)
- ✅ View profile information
- ✅ Edit name, phone
- ✅ Change password
- ✅ Update profile

### Customer Restrictions
- ❌ Cannot access `/admin/*` routes
- ❌ Cannot access `/staff/*` routes
- ❌ Cannot manage other users' bookings
- ✅ Can only see their own bookings
- ✅ Can only cancel their own bookings

---

## 🔒 Access Control Matrix

| Feature | Customer | Staff | Admin |
|---------|----------|-------|-------|
| Browse Events | ✅ | ✅ | ✅ |
| Book Tickets | ✅ | ❌ | ✅ |
| View Own Bookings | ✅ | ❌ | ✅ |
| Manage All Bookings | ❌ | ✅ | ✅ |
| Verify Tickets | ❌ | ✅ | ✅ |
| Check-In Visitors | ❌ | ✅ | ✅ |
| View Payments | ❌ | ✅ | ✅ |
| Manage Stadiums | ❌ | ❌ | ✅ |
| Manage Events | ❌ | ❌ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |
| View Reports | ❌ | ❌ | ✅ |
| System Settings | ❌ | ❌ | ✅ |

---

## 🧪 Test Scenarios

### Scenario 1: Complete Booking Flow (Customer)
1. Login as customer
2. Go to Events page
3. Click on an event
4. Click "Book Tickets"
5. Select 2-3 seats
6. Click "Continue to Checkout"
7. Review and confirm
8. Complete payment
9. View ticket with QR code
10. Check booking history

### Scenario 2: Manage Bookings (Staff)
1. Login as staff
2. View staff dashboard
3. Go to Manage Bookings
4. Search for a booking
5. Update booking status
6. Verify a ticket (scan QR)
7. Check in a visitor

### Scenario 3: Full Admin Operations (Admin)
1. Login as admin
2. View dashboard statistics
3. Create a new stadium
4. Create a new event for that stadium
5. Generate seats for the stadium
6. View all bookings
7. Update a booking status
8. View reports
9. Manage users (edit, block/unblock)
10. Export reports

### Scenario 4: Access Control Test
1. Login as customer
2. Try to access `/admin` → Should see 403 Forbidden
3. Try to access `/staff` → Should see 403 Forbidden
4. Logout
5. Login as staff
6. Try to access `/admin` → Should see 403 Forbidden
7. Try to access customer booking page → Should work
8. Logout
9. Login as admin
10. Access all pages → Should work

---

## 🐛 Known Issues & Fixes Applied

### ✅ Fixed Issues:
1. ✅ SQL compatibility (MONTH/YEAR → strftime)
2. ✅ Array.map errors (safe array extraction)
3. ✅ Stadium dropdown empty (data.data extraction)
4. ✅ Login redirects (role-based routing)
5. ✅ React Router warnings (future flags)
6. ✅ Staff role added to database
7. ✅ Middleware for staff routes

### 🚧 Placeholder Features (Staff):
- Booking management page
- Ticket verification page
- Check-in system page
- Payments view page

---

## 📝 Test Checklist

### Pre-Test Setup
- [ ] Backend running on port 8000
- [ ] Frontend running on port 5174
- [ ] Database has sample data
- [ ] All users created (admin, staff, 2 customers)

### Admin Flow
- [ ] Login successful → redirects to /admin
- [ ] Dashboard loads with stats
- [ ] Can create stadium
- [ ] Can create event
- [ ] Can generate seats
- [ ] Can view bookings
- [ ] Can manage users
- [ ] Can view reports

### Staff Flow
- [ ] Login successful → redirects to /staff
- [ ] Dashboard shows staff theme (green)
- [ ] Quick actions visible
- [ ] Cannot access admin routes (403)

### Customer Flow
- [ ] Login successful → redirects to /
- [ ] Can browse events
- [ ] Can view event details
- [ ] Can select seats
- [ ] Can complete checkout
- [ ] Can make payment
- [ ] Can view tickets
- [ ] Can view booking history
- [ ] Cannot access admin/staff routes (403)

### Logout
- [ ] Admin can logout
- [ ] Staff can logout
- [ ] Customer can logout
- [ ] After logout, redirects to login page

---

## 🎯 Success Criteria

All flows are working correctly when:
1. ✅ Each user type logs in and sees correct dashboard
2. ✅ Each user type can access only their allowed pages
3. ✅ 403 errors shown when accessing unauthorized pages
4. ✅ All CRUD operations work for authorized users
5. ✅ Booking flow completes successfully
6. ✅ No console errors during normal operation
7. ✅ All redirects work correctly
8. ✅ Logout works and clears session

---

## 🆘 Troubleshooting

### Issue: Can't login
- Clear browser cache
- Check servers are running
- Verify credentials in LOGIN-CREDENTIALS.txt

### Issue: 403 Forbidden
- This is correct! Different roles have different access
- Login with appropriate role for that page

### Issue: Events not loading
- Check backend server is running
- Check database has events (run seeders)
- Check browser console for errors

### Issue: Seats not appearing
- Make sure seats were generated for the stadium
- Go to Admin → Seats → Generate Seats

---

**Last Updated:** October 11, 2026
**System Status:** ✅ All Flows Implemented
**Staff Role:** ✅ Added (some features are placeholders)
