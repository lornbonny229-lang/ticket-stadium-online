# 🔔 Notification System Setup Guide

This guide explains how to set up and use all three notification features: Website Notifications, Email Notifications, and Telegram Notifications.

## ✅ What's Been Implemented

### 1. Website Notification Bell (✓ READY TO USE)
- **Status:** ✅ Fully implemented and working
- **Features:**
  - Bell icon in header with notification count
  - Dropdown showing recent notifications
  - Auto-notification after successful booking
  - Click notification to view booking details
  - Mark notifications as read
  - Persistent storage using localStorage

**No setup required!** Just log in and make a booking to see it in action.

### 2. PDF Ticket Download (⚠️ Requires composer package)
- **Status:** ⏳ Code ready, waiting for package installation
- **Features:**
  - Professional PDF ticket with event details
  - Unique ticket codes and QR codes
  - Download from My Bookings page
  - View in browser or download to device

**Setup:**
```bash
# Run this command in fresh-backend folder:
cd "d:\ticket stadium online\fresh-backend"
composer require barryvdh/laravel-dompdf

# Then publish config (optional):
php artisan vendor:publish --provider="Barryvdh\DomPDF\ServiceProvider"
```

### 3. Email Notifications (⚠️ Requires SMTP setup)
- **Status:** ✅ Code ready, requires email configuration
- **Features:**
  - HTML email with booking confirmation
  - Event details, seat information, payment summary
  - Direct link to view booking
  - Professional styling

**Setup - Option A: Gmail (Recommended for testing)**

1. Enable 2-Step Verification in your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Update `fresh-backend/.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password-here
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-email@gmail.com
MAIL_FROM_NAME="StadiumTickets"

# Frontend URL for email links
APP_FRONTEND_URL=http://localhost:5173
```

**Setup - Option B: Mailtrap (Recommended for development)**

1. Sign up at https://mailtrap.io (free)
2. Get your SMTP credentials from your inbox
3. Update `.env`:

```env
MAIL_MAILER=smtp
MAIL_HOST=sandbox.smtp.mailtrap.io
MAIL_PORT=2525
MAIL_USERNAME=your-mailtrap-username
MAIL_PASSWORD=your-mailtrap-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@stadiumtickets.com
MAIL_FROM_NAME="StadiumTickets"

APP_FRONTEND_URL=http://localhost:5173
```

### 4. Telegram Notifications (⚠️ Requires bot setup)
- **Status:** ✅ Code ready, requires Telegram bot configuration
- **Features:**
  - Instant notifications to Telegram
  - Booking confirmations with full details
  - Admin notifications for new bookings
  - Daily summary reports (optional)

**Setup:**

1. **Create a Telegram Bot:**
   - Open Telegram and search for @BotFather
   - Send `/newbot` command
   - Follow instructions to name your bot
   - Copy the bot token (looks like: `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`)

2. **Get Your Chat ID:**
   - Send a message to your bot
   - Visit: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
   - Find your `chat_id` in the JSON response

3. **Update `.env`:**
```env
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
TELEGRAM_CHAT_ID=your-chat-id-here
```

4. **Test it:**
```bash
php artisan tinker
# Then run:
$telegram = new \App\Services\TelegramService();
$telegram->sendMessage("🎉 Test notification from StadiumTickets!");
```

## 🚀 Quick Start

### Step 1: Install PDF Package
```bash
cd "d:\ticket stadium online\fresh-backend"
composer require barryvdh/laravel-dompdf
```

### Step 2: Configure Email (Choose one method)
Edit `fresh-backend/.env` with your email settings (see options above)

### Step 3: Configure Telegram (Optional)
Add bot token and chat ID to `.env` (see setup above)

### Step 4: Test Everything
1. Start the servers:
   ```bash
   # Backend (from fresh-backend folder):
   php artisan serve

   # Frontend (from frontend folder):
   npm run dev
   ```

2. Login as customer: `customer@stadium.com` / `password`

3. Book a ticket:
   - Browse events
   - Select an event
   - Choose seats
   - Complete checkout

4. Check notifications:
   - ✅ **Website:** Bell icon in header will show notification
   - ✅ **PDF:** "Download PDF Ticket" button in My Bookings
   - 📧 **Email:** Check your inbox/Mailtrap
   - 📱 **Telegram:** Check your bot chat

## 📱 Features Breakdown

### Website Notifications
```javascript
// Automatically triggered after successful booking
// Located at: frontend/src/pages/customer/Checkout.jsx

addNotification({
  title: '🎉 Booking Confirmed!',
  message: `Your booking for ${event.title} has been confirmed`,
  icon: '🎫',
  link: `/my-bookings/${booking.id}`
});
```

**Bell icon shows:**
- 🔴 Red badge with unread count
- 📋 Dropdown list of recent notifications
- 🔗 Click to navigate to booking
- ✓ Auto-mark as read on click

### PDF Tickets
```php
// Backend route: GET /api/tickets/{bookingId}/download-pdf
// View: resources/views/tickets/pdf.blade.php

- Booking number with QR code
- Event details (name, date, time, stadium)
- Customer information
- Seat details with ticket codes
- Payment summary with fees
- Professional layout ready to print
```

### Email Notifications
```php
// Sent automatically after payment confirmation
// Template: resources/views/emails/booking-confirmation.blade.php

Includes:
- Confirmation message
- Booking number
- Event details
- Seat list with codes
- Payment breakdown
- Important reminders
- Link to view booking
```

### Telegram Notifications
```php
// Sent automatically after payment confirmation
// Service: app/Services/TelegramService.php

Format:
🎉 New Booking Confirmed!
📋 Booking Number: BK-2026-0001
👤 Customer: John Doe
📧 Email: customer@example.com
🎫 Event Details: ...
💰 Payment: $50.00
```

## 🎯 Usage Examples

### Manually Trigger Website Notification
```javascript
import { useNotifications } from '../contexts/NotificationContext';

const { addNotification } = useNotifications();

addNotification({
  title: 'Custom Title',
  message: 'Your message here',
  icon: '🎉', // Any emoji
  link: '/some-page' // Optional
});
```

### Manually Send Email
```php
use App\Mail\BookingConfirmation;
use Illuminate\Support\Facades\Mail;

$booking = Booking::with(['event', 'user', 'tickets'])->find($bookingId);
Mail::to($booking->user->email)->send(new BookingConfirmation($booking));
```

### Manually Send Telegram Message
```php
use App\Services\TelegramService;

$telegram = new TelegramService();
$telegram->sendMessage("Your custom message here");

// Or for booking confirmation:
$telegram->sendBookingConfirmation($booking);
```

## 🐛 Troubleshooting

### PDF Not Downloading
1. Check if composer package is installed:
   ```bash
   composer show barryvdh/laravel-dompdf
   ```
2. If not installed, run:
   ```bash
   composer require barryvdh/laravel-dompdf
   ```
3. Check Laravel logs: `fresh-backend/storage/logs/laravel.log`

### Email Not Sending
1. Verify `.env` settings are correct
2. Test connection:
   ```bash
   php artisan tinker
   Mail::raw('Test email', function($message) {
       $message->to('test@example.com')->subject('Test');
   });
   ```
3. Check Laravel logs for errors
4. For Gmail, ensure App Password is used, not regular password

### Telegram Not Working
1. Verify bot token is correct
2. Make sure you've sent at least one message to the bot
3. Check chat_id is correct (must be a number)
4. Test with:
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/getMe"
   ```

### Website Notifications Not Appearing
1. Clear browser localStorage: `localStorage.clear()`
2. Check browser console for errors
3. Make sure NotificationProvider wraps the app
4. Verify bell icon is imported in Header

## 📊 Status Summary

| Feature | Status | Setup Required |
|---------|--------|----------------|
| Website Bell Notifications | ✅ Working | None |
| PDF Ticket Download | ⏳ Pending | Install composer package |
| Email Notifications | ⚠️ Ready | Configure SMTP in .env |
| Telegram Notifications | ⚠️ Ready | Create bot & add to .env |

## 🎉 Next Steps

1. ✅ Install PDF library: `composer require barryvdh/laravel-dompdf`
2. 📧 Configure email (choose Gmail or Mailtrap)
3. 📱 Setup Telegram bot (optional)
4. 🧪 Test by making a booking
5. 🎊 Enjoy your complete notification system!

## 💡 Tips

- **Development:** Use Mailtrap for emails to avoid spamming real inboxes
- **Production:** Use proper SMTP service (Gmail, SendGrid, AWS SES, etc.)
- **Telegram:** Great for admin notifications and monitoring
- **Website Notifications:** Always work, no setup needed!
- **Testing:** Use `customer@stadium.com` / `password` to test

## 📞 Support

If you encounter any issues:
1. Check Laravel logs: `fresh-backend/storage/logs/laravel.log`
2. Check browser console for frontend errors
3. Verify all environment variables are set correctly
4. Make sure both backend and frontend servers are running

---

**Created:** January 2026
**System:** Stadium Ticket Online Booking System
**Version:** 1.0
