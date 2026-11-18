# Backend Review — Bakong/KHQR Payment System

## Evidence Summary

Build evidence: `install-qr3.log` confirms successful installation of `endroid/qr-code 4.8.5` and `barryvdh/laravel-dompdf v2.2.0`. `git-commit.log` confirms all files were committed. No test suite output was provided; review is based on static analysis of source files and vendor code.

---

## Findings

### BLOCKER-1 · Wrong `use` import for DomPDF Facade — `InvoiceController.php:7`

**File:** `app/Http/Controllers/Api/InvoiceController.php`, line 7  
**Import used:** `use Barryvdh\LaravelDompdf\Facade\Pdf;`  
**Actual vendor namespace:** `Barryvdh\DomPDF\Facade\Pdf` (confirmed in `vendor/barryvdh/laravel-dompdf/src/Facade/Pdf.php`, line 3)

The namespace segment `LaravelDompdf` does not exist in the installed package; the correct segment is `DomPDF`. PHP will throw a fatal `Class "Barryvdh\LaravelDompdf\Facade\Pdf" not found` error on every call to `downloadPdf`, making the PDF download endpoint completely non-functional.

**Correction:** Change line 7 to:
```php
use Barryvdh\DomPDF\Facade\Pdf;
```

---

### BLOCKER-2 · Hardcoded wrong TLV length for `bakong.com.kh` in KHQR string — `BakongPaymentService.php`

**File:** `app/Services/BakongPaymentService.php`, inside `buildKhqrString()`  
**Code:**
```php
$accountInfo = '0010bakong.com.kh'
    . '0115' . ...
```

The sub-TLV `0010bakong.com.kh` claims tag `00`, length `10` (decimal), value `bakong.com.kh`. The string `bakong.com.kh` is 13 characters, not 10. EMV/KHQR parsers validate length fields; this mismatch causes the QR payload to fail parsing at any compliant reader, rendering all generated QR codes unscannable.

**Correction:**
```php
$accountInfo = '0013bakong.com.kh'
    . '0115' . ...
```

---

### BLOCKER-3 · IDOR via predictable token bypasses ownership check in `downloadPdf` — `InvoiceController.php`

**File:** `app/Http/Controllers/Api/InvoiceController.php`, lines 54–60  
**Code:**
```php
$token = $request->query('token');
$validToken = $token && $token === md5('invoice-' . $bookingId);

if (!$validToken) {
    if (!$request->user() || $booking->user_id !== $request->user()->id) {
        return response()->json(..., 403);
    }
}
```

`md5('invoice-' . $bookingId)` is deterministic from the booking ID alone, which any authenticated user can discover. Any authenticated user who guesses or obtains a booking ID can construct the token and download that booking's invoice PDF without being the owner. The route already requires `auth:sanctum`, so there is no legitimate use-case for this bypass; it only introduces an exploitable IDOR.

**Correction:** Remove the token bypass entirely. If a shareable link is needed, generate a signed URL using Laravel's `URL::temporarySignedRoute()`.

---

## Checks That Passed

1. **endroid/qr-code namespaces (v4.8.5 installed, not v5):** All class paths used (`Endroid\QrCode\QrCode`, `PngWriter`, `Color`, `Encoding`, `ErrorCorrectionLevelMedium`, `RoundBlockSizeModeMargin`) exist verbatim in the installed vendor source with the same constructor signatures. No mismatch.

2. **No other broken `use` imports:** `PaymentController`, `PaymentSettingsController`, `BakongPaymentService`, `TelegramService`, and `BakongSettingsSeeder` all have valid, resolvable imports.

3. **Route middleware groups:** `generateQr` (line 75), both invoice routes (lines 77–78) are inside `auth:sanctum`. `PaymentSettingsController` routes are inside `['auth:sanctum', 'admin']`. Correct.

4. **`downloadPdf` null-payment safety:** The blade template guards every payment field access with `?? 'N/A'` or `if($payment && ...)`. No null-dereference crash for unpaid bookings.

5. **TelegramService field names:** `$booking->event->event_name`, `$booking->bookingDetails->count()`, and `$booking->booking_status` all match the Event, Booking, and Booking models respectively.

6. **CRC16-CCITT-FALSE implementation:** The `crc16()` method uses init value `0xFFFF`, polynomial `0x1021`, MSB-first bit processing, with `& 0xFFFF` masking after each step. This is the correct CRC-16/CCITT-FALSE algorithm required by the EMV QR Code Specification.
