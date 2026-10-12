# Quick Start Guide - Stadium Ticket Booking System

## Prerequisites Check
- [ ] PHP 8.1+ installed (`php --version`)
- [ ] Composer installed (`composer --version`)
- [ ] Node.js 18+ installed (`node --version`)
- [ ] XAMPP installed with MySQL
- [ ] Git installed (optional)

## 🚀 5-Minute Setup

### Step 1: Start Database (30 seconds)
1. Open **XAMPP Control Panel**
2. Click **Start** for **Apache**
3. Click **Start** for **MySQL**
4. Open **phpMyAdmin**: http://localhost/phpmyadmin
5. Create new database: `stadium_booking`

### Step 2: Setup Backend (2-3 minutes)

```bash
# Navigate to backend directory
cd "d:\ticket stadium online\backend"

# Install dependencies
composer install

# Run migrations and seed data
php artisan migrate
php artisan db:seed

# Start Laravel server
php artisan serve
```

**Backend is now running at: http://localhost:8000**

### Step 3: Setup Frontend (2 minutes)

Open a **NEW terminal window**:

```bash
# Navigate to frontend directory
cd "d:\ticket stadium online\frontend"

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend is now running at: http://localhost:5173**

## ✅ Verify Installation

### Test Backend
1. Open: http://localhost:8000
2. You should see: `{"message":"Stadium Ticket Booking API","version":"1.0.0","status":"running"}`

### Test API
```bash
curl http://localhost:8000/api/events
```

You should get a JSON response with 6 events.

### Test Frontend
1. Open: http://localhost:5173
2. You should see the welcome page with project information

## 🔑 Login Credentials

### Admin Account
```
Email: admin@stadium.com
Password: password
```

### Customer Account
```
Email: customer@stadium.com
Password: password
```

## 🧪 Test the API

### Login (Get Token)
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@stadium.com\",\"password\":\"password\"}"
```

Copy the `token` from the response.

### Get User Info (with token)
```bash
curl http://localhost:8000/api/auth/user \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Events
```bash
curl http://localhost:8000/api/events
```

### Get Stadiums
```bash
curl http://localhost:8000/api/stadiums
```

## 📊 What's Available

After seeding, you'll have:
- **3 Users** (1 admin, 2 customers)
- **3 Stadiums** in Cambodia
- **6 Events** (upcoming)
- **1000+ Seats** per stadium (VIP and Regular)

## 🎯 Next Steps

### To Test the Full System:

1. **Implement Frontend Components** (see frontend/README.md)
   - Start with AuthContext and auth pages
   - Then implement customer pages
   - Finally admin pages

2. **Test Customer Flow:**
   - Browse events
   - Select seats
   - Create booking
   - Process payment
   - View ticket

3. **Test Admin Flow:**
   - View dashboard
   - Manage stadiums
   - Manage events
   - View bookings
   - Generate reports

## 🔧 Troubleshooting

### Port Already in Use
If port 8000 or 5173 is busy:
```bash
# Backend on different port
php artisan serve --port=8001

# Update frontend proxy in vite.config.js
```

### Database Connection Error
1. Verify MySQL is running in XAMPP
2. Check database name is `stadium_booking`
3. Verify `.env` has correct credentials:
   ```
   DB_DATABASE=stadium_booking
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### Composer Install Fails
Make sure PHP 8.1+ is in your PATH:
```bash
php --version
```

### NPM Install Fails
Make sure Node.js 18+ is installed:
```bash
node --version
npm --version
```

### CORS Errors
If you see CORS errors in browser console:
```bash
cd backend
php artisan config:clear
php artisan cache:clear
```

## 📱 API Endpoints Quick Reference

### Public Endpoints
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/events` - List events
- `GET /api/events/{id}` - Event details
- `GET /api/stadiums` - List stadiums
- `GET /api/stadiums/{id}/seats?event_id={id}` - Get seats

### Authenticated Endpoints (Require token)
- `GET /api/auth/user` - Current user
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - User bookings
- `POST /api/payments/process` - Process payment
- `GET /api/tickets` - User tickets

### Admin Endpoints (Require admin role)
- `GET /api/admin/dashboard/stats` - Dashboard
- `POST /api/admin/stadiums` - Create stadium
- `POST /api/admin/events` - Create event
- `POST /api/admin/seats/generate` - Generate seats
- `GET /api/admin/bookings` - All bookings
- `GET /api/admin/reports/monthly` - Monthly report

## 🎉 Success!

Your Stadium Ticket Booking System backend is now running!

The frontend structure is ready for component implementation. See `frontend/README.md` for detailed component specifications.

## 📚 Additional Resources

- **Main README**: `README.md` - Complete system documentation
- **Backend README**: `backend/README.md` - API documentation
- **Frontend README**: `frontend/README.md` - Component guide
- **Implementation Summary**: `IMPLEMENTATION_SUMMARY.md` - What's built

## 💡 Tips

1. Keep both terminal windows open (backend and frontend)
2. Use Postman or curl to test API endpoints
3. Check browser console for frontend errors
4. Check Laravel logs in `backend/storage/logs/`
5. Use phpMyAdmin to inspect database

---

**Status: Backend ✅ Ready | Frontend Structure ✅ Ready | Database ✅ Seeded**

Happy coding! 🚀
