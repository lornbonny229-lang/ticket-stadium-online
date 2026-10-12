# Add Staff User to Database

## Option 1: Run the Batch File (Easiest)

1. Navigate to `fresh-backend` folder
2. Double-click `add-staff.bat`
3. Wait for confirmation message
4. Done!

## Option 2: Manual PHP Script

1. Open Command Prompt (CMD)
2. Navigate to project:
   ```
   cd /d "d:\ticket stadium online\fresh-backend"
   ```
3. Run the script:
   ```
   php add_staff_user.php
   ```
4. You should see: "Staff user created successfully!"

## Option 3: Direct Database Insert (SQLite Browser)

1. Download and install **DB Browser for SQLite** from: https://sqlitebrowser.org/
2. Open the database file: `fresh-backend\database\database.sqlite`
3. Go to "Execute SQL" tab
4. Run this SQL query:
   ```sql
   INSERT INTO users (name, email, phone, password, role, email_verified_at, created_at, updated_at)
   VALUES (
       'Staff User',
       'staff@stadium.com',
       '+855-12-345-679',
       '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
       'staff',
       datetime('now'),
       datetime('now'),
       datetime('now')
   );
   ```
5. Click "Execute" button (play icon)
6. Click "Write Changes" button
7. Done!

## Verify Staff User Was Added

Run this query in DB Browser:
```sql
SELECT * FROM users WHERE email = 'staff@stadium.com';
```

You should see the staff user with:
- Email: staff@stadium.com
- Role: staff
- Name: Staff User

## Staff Login Credentials

After adding the staff user, you can login with:

**Email:** staff@stadium.com  
**Password:** password

The staff user will be redirected to `/staff` (Staff Dashboard) after login.

## Staff Features

Staff users have access to:
- ✅ Staff Dashboard (`/staff`)
- ✅ Manage Bookings
- ✅ Verify Tickets  
- ✅ Check-In Visitors
- ✅ View Payments

(Note: Some features are placeholder pages for now)
