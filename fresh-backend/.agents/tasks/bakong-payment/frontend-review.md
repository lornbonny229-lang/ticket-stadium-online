# Frontend Review — Bakong/KHQR Payment System

## Evidence Summary

All six changed files were read directly from the working tree (commit `f38b5d7`).  
A `dist/` directory timestamped at the same minute as the commit confirms `npm run build` was run and produced output without halting. No separate build log was recorded in the commit message, so build success is inferred from the dist artifact rather than a captured log.

---

## Checklist Findings

### 1. `generateKhqr` import and usage in `Payment.jsx` ✅
`paymentService.js` exports `generateKhqr` as a named export (line visible in service file).  
`Payment.jsx` imports it: `import { processPayment, generateKhqr } from '../../services/paymentService';`  
Called correctly in `handleGenerateQr` with `bookingId`. No issue.

### 2. Countdown interval cleared on unmount ✅
`useEffect` cleanup at the top of `Payment.jsx`:
```js
return () => {
  if (countdownRef.current) clearInterval(countdownRef.current);
};
```
`startCountdown` also calls `clearInterval(countdownRef.current)` before starting a new interval. The interval is also cleared on payment method change and on successful payment. No leak.

### 3. `qrData` null-safety ✅
The KHQR section renders `{!qrData ? <generate button> : <QR display>}`. All `qrData.*` property accesses only happen inside the `qrData`-truthy branch. If `generateKhqr` returns an error, `qrData` remains `null` and an `Alert` is shown instead. No crash path.

### 4. `InvoiceDownload` imported and used in success screen ✅
Imported from `../../components/shared/InvoiceDownload` and rendered in the `paymentSuccess` branch with `bookingId` passed as prop. `InvoiceDownload` itself validates the prop before calling the API (`if (!bookingId) return`). No issue.

### 5. Admin route registered in router ✅
`App.jsx` contains:
```jsx
<Route
  path="/admin/payment-settings"
  element={
    <ProtectedRoute adminOnly={true}>
      <PaymentSettings />
    </ProtectedRoute>
  }
/>
```
`PaymentSettings` is imported and the route is protected. No issue.

### 6. `qrcode.react` named export in `PaymentSettings.jsx` ✅
`PaymentSettings.jsx` imports `{ QRCodeSVG }` from `qrcode.react`.  
The installed package is v3.2.0. Its type declaration (`lib/index.d.ts`) explicitly exports `QRCodeSVG` as a named export. The import is correct.

### 7. Build output ✅ (inferred)
No captured build log in commit message. However `dist/` exists with an `index.html` and `assets/` directory dated exactly at commit time (11/18/2026 2:32 PM), which is the standard Vite output structure and indicates the build completed. Missing explicit build log is noted but the artifact provides sufficient evidence.

---

## Blockers

### B-1 — "View Ticket" button navigates to a non-existent route

**File:** `frontend/src/pages/customer/Payment.jsx`, success screen (~line 172)  
**Code:**
```jsx
onClick={() => navigate(`/tickets/${bookingId}`)}
```
**Router state:** `App.jsx` registers `/tickets` (no parameter) and `/my-bookings/:id`. There is no `/tickets/:id` route. After a successful payment, clicking "View Ticket" hits the catch-all `<Navigate to="/" replace />` and silently redirects the user to the home page instead of showing their ticket.

**Required fix:** Change the navigate target to the route that actually exists for a single booking's ticket, which is `/my-bookings/${bookingId}` (matches the `path="/my-bookings/:id"` route that renders `<Tickets />`). Alternatively register `/tickets/:id` in the router pointing to `<Tickets />`.
