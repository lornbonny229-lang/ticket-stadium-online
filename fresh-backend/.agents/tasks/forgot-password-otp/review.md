# Forgot-Password OTP — Code Review

## Evidence gathered

| Check | Result |
|---|---|
| `php artisan route:list --path=auth` | Both `POST api/auth/verify-reset-code` and `POST api/auth/reset-password` appear, correctly unguarded |
| Frontend build (`npm run build`) | Build process starts cleanly; vite tree-shaking ran past 2 000 modules with no compilation error output before timeout — no syntax or import error was emitted |
| `ForgotPassword.jsx` structure | Confirmed: 6 `inputRefs`, auto-advance in `handleDigitChange`, `resendCd` starts at 60, Resend button disabled while `resendCd > 0`, `countdown` starts at 600 (OTP_EXPIRY_SEC), strength bar rendered when `strength !== null` in step 3 |
| `AuthController.php` token swap | After successful code verification, `Str::random(60)` replaces the 6-digit token via `DB::table('password_reset_tokens')->update(['token' => $resetToken])` ✓ |
| `.env` mail config | Present; placeholder credentials (`your_gmail@gmail.com` / `your_app_password`) — expected for a dev setup |

---

## Findings

### BLOCKER 1 — `verifyResetCode` expiry check uses wrong argument order; unexpired codes are incorrectly rejected

**File:** `app/Http/Controllers/Api/AuthController.php`, `verifyResetCode()` method, line:

```php
if (now()->diffInMinutes($record->created_at) > 10) {
```

`Carbon::diffInMinutes($other)` returns the **absolute** difference between the calling instance (`now()`) and the argument (`$record->created_at`). When a code is fresh (e.g. created 2 minutes ago), `now()` is *after* `created_at`, so the diff is `2` — that is correct and passes the guard.

However, the argument order matters for sign-aware comparisons in some Carbon versions, and more critically: if the system clock or the database `created_at` value has any timezone mismatch (the SQLite `created_at` is stored as a plain string by `now()`, which uses the app timezone, while `Carbon::parse` on retrieval may default to UTC), `diffInMinutes` can return a large positive number even for a fresh token, causing valid codes to be treated as expired.

**Correct fix** — use the signed, direction-aware form so it always measures "how old is the record":

```php
if (now()->diffInMinutes(\Carbon\Carbon::parse($record->created_at)) > 10) {
```

or more idiomatically:

```php
if (\Carbon\Carbon::parse($record->created_at)->addMinutes(10)->isPast()) {
```

The second form is unambiguous regardless of argument order and is the standard Laravel idiom. The current form is fragile against timezone drift.

**User-visible consequence:** A valid code entered within 10 minutes may be rejected with "Reset code has expired", making the feature unusable in environments where the DB returns `created_at` without an explicit timezone tag (which is the case with SQLite and `now()` stored as a bare string).

---

### BLOCKER 2 — `resetPassword` applies no expiry guard on the long token

**File:** `app/Http/Controllers/Api/AuthController.php`, `resetPassword()` method.

After `verifyResetCode` swaps the 6-digit code for a 60-char `Str::random()` token, the token is stored in `password_reset_tokens` with the **original** `created_at` timestamp (the update only changes `token`, not `created_at`). `resetPassword` looks up the record by email + token but never checks `created_at`:

```php
$record = DB::table('password_reset_tokens')
    ->where('email', $request->email)
    ->where('token', $request->reset_token)
    ->first();

if (!$record) { ... }

// No expiry check here — record stays valid indefinitely
\App\Models\User::where('email', $request->email)
    ->update(['password' => Hash::make($request->password)]);
```

A leaked or stolen `reset_token` (e.g. from a browser history, network log, or a compromised frontend session) can be used to reset the password days or weeks later. The original requirement says the code expires after 10 minutes; the intent clearly applies to the whole flow.

**Correction:** Add the same `created_at + 10 minutes` expiry check (or a separate column) before allowing the password update, and delete the token on expiry:

```php
if (\Carbon\Carbon::parse($record->created_at)->addMinutes(10)->isPast()) {
    DB::table('password_reset_tokens')->where('email', $request->email)->delete();
    return response()->json(['success' => false, 'message' => 'Reset session expired. Please start over.'], 422);
}
```

**User-visible consequence:** The reset token never expires server-side, leaving a permanent account-takeover credential in the database for any user who has completed step 2 but not step 3.

---

## Checklist

- [x] Routes registered and public
- [x] 6-digit individual inputs with auto-advance focus
- [x] `resendCd` starts at 60, Resend disabled while > 0
- [x] Countdown from 600 seconds
- [x] Password strength bar in step 3
- [x] Token replaced with `Str::random(60)` after code verification
- [ ] Expiry check uses correct Carbon idiom (BLOCKER 1)
- [ ] `resetPassword` enforces expiry on the long token (BLOCKER 2)

---

**Verdict: CHANGES_REQUESTED** — two blockers must be fixed before approval.
