<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Mail\PasswordResetCode;
use Carbon\Carbon;

class AuthController extends Controller
{
    public function googleAuth(Request $request)
    {
        try {
            // Accept either a JWT credential or a plain profile from userinfo API
            $email  = $request->input('email');
            $name   = $request->input('name', 'Google User');
            $avatar = $request->input('picture');

            // If credential JWT was sent instead, decode it
            if (!$email && $request->has('credential')) {
                $parts = explode('.', $request->credential);
                if (count($parts) === 3) {
                    $payload = json_decode(base64_decode(str_pad(strtr($parts[1], '-_', '+/'), strlen($parts[1]) % 4, '=', STR_PAD_RIGHT)), true);
                    $email  = $payload['email'] ?? null;
                    $name   = $payload['name'] ?? $payload['given_name'] ?? 'Google User';
                    $avatar = $payload['picture'] ?? null;
                }
            }

            if (!$email) {
                return response()->json(['success' => false, 'message' => 'Could not get email from Google'], 422);
            }

            // Find or create user
            $user = User::where('email', $email)->first();
            if (!$user) {
                $user = User::create([
                    'name'     => $name,
                    'email'    => $email,
                    'password' => Hash::make(Str::random(32)),
                    'role'     => 'customer',
                    'avatar'   => $avatar,
                    'phone'    => null,
                ]);
            } elseif ($avatar && !$user->avatar) {
                $user->update(['avatar' => $avatar]);
            }

            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Google login successful',
                'data'    => ['user' => $user->fresh(), 'token' => $token],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Google authentication failed: ' . $e->getMessage()], 500);
        }
    }

    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'nullable|string|max:20',
            'password' => 'required|string|min:8|confirmed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'password' => Hash::make($request->password),
            'role' => 'customer',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'User registered successfully',
            'data' => [
                'user' => $user,
                'token' => $token
            ]
        ], 201);
    }

    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Find user and verify password manually — no session needed
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Wrong email or password. No account yet? Press Register.'
            ], 401);
        }

        // Check if user is blocked
        if (isset($user->is_blocked) && $user->is_blocked) {
            return response()->json([
                'success' => false,
                'message' => 'Your account has been suspended.'
            ], 403);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data'    => ['user' => $user, 'token' => $token]
        ]);
    }

    public function logout(Request $request)
    {
        try {
            // Get the user
            $user = $request->user();
            
            if ($user) {
                // Delete current token
                $token = $user->currentAccessToken();
                if ($token) {
                    $token->delete();
                }
                
                // Alternative: Delete all tokens
                // $user->tokens()->delete();
            }

            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ], 200);
            
        } catch (\Exception $e) {
            // Log the error but still return success
            \Log::error('Logout error: ' . $e->getMessage());
            
            return response()->json([
                'success' => true,
                'message' => 'Logged out successfully'
            ], 200);
        }
    }

    public function user(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name'   => 'sometimes|string|max:255',
            'phone'  => 'sometimes|nullable|string|max:20',
            'email'  => 'sometimes|email|unique:users,email,' . $user->id,
            'avatar' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'password' => 'sometimes|string|min:8|confirmed',
            'current_password' => 'required_with:password|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['name', 'phone', 'email']);

        if ($request->filled('password')) {
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your current password is wrong.'
                ], 422);
            }
            $data['password'] = Hash::make($request->password);
        }

        // Handle avatar upload
        if ($request->hasFile('avatar')) {
            // Delete old avatar if exists
            if ($user->avatar && file_exists(public_path($user->avatar))) {
                unlink(public_path($user->avatar));
            }
            // Ensure directory exists
            if (!file_exists(public_path('uploads/avatars'))) {
                mkdir(public_path('uploads/avatars'), 0775, true);
            }
            $image    = $request->file('avatar');
            $filename = 'avatar_' . $user->id . '_' . time() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/avatars'), $filename);
            $data['avatar'] = '/uploads/avatars/' . $filename;
        }

        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $user
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $email = $request->email;
        $code  = (string) random_int(100000, 999999);

        // Delete any existing token for this email, then insert fresh one
        DB::table('password_reset_tokens')->where('email', $email)->delete();
        DB::table('password_reset_tokens')->insert([
            'email'      => $email,
            'token'      => $code,
            'created_at' => now(),
        ]);

        // Send email
        Mail::to($email)->send(new PasswordResetCode($code));

        return response()->json([
            'success' => true,
            'message' => 'A 6-digit reset code has been sent to your email.'
        ]);
    }

    public function verifyResetCode(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
            'code'  => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $validator->errors()
            ], 422);
        }

        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->where('token', $request->code)
            ->first();

        if (!$record) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired reset code.'
            ], 422);
        }

        // Expire after 10 minutes (Carbon::parse handles SQLite bare strings safely)
        if (Carbon::parse($record->created_at)->addMinutes(10)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json([
                'success' => false,
                'message' => 'Reset code has expired. Please request a new one.'
            ], 422);
        }

        // Swap the 6-digit code for a long secure token
        $resetToken = Str::random(60);
        DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->update(['token' => $resetToken]);

        return response()->json([
            'success'     => true,
            'message'     => 'Code verified successfully.',
            'reset_token' => $resetToken,
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email'                 => 'required|email|exists:users,email',
            'reset_token'           => 'required|string',
            'password'              => 'required|string|min:8|confirmed',
            'password_confirmation' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $validator->errors()
            ], 422);
        }

        $record = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->where('token', $request->reset_token)
            ->first();

        if (!$record) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired reset token.'
            ], 422);
        }

        // Reset token also expires after 10 minutes (same window as the OTP)
        if (Carbon::parse($record->created_at)->addMinutes(10)->isPast()) {
            DB::table('password_reset_tokens')->where('email', $request->email)->delete();
            return response()->json([
                'success' => false,
                'message' => 'Reset token has expired. Please start the process again.'
            ], 422);
        }

        // Update the password
        \App\Models\User::where('email', $request->email)
            ->update(['password' => Hash::make($request->password)]);

        // Delete the used token
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully.',
        ]);
    }
}
