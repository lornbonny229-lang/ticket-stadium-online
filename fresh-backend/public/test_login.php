<?php
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();
header('Content-Type: application/json');

// Test 1: Check user exists
$user = \App\Models\User::where('email', 'admin@stadium.com')->first();

// Test 2: Check password
$passwordOk = $user ? \Illuminate\Support\Facades\Hash::check('password', $user->password) : false;

// Test 3: Try Auth::attempt
$authOk = \Illuminate\Support\Facades\Auth::attempt([
    'email' => 'admin@stadium.com',
    'password' => 'password'
]);

echo json_encode([
    'user_found'    => !!$user,
    'user_role'     => $user?->role,
    'password_ok'   => $passwordOk,
    'auth_attempt'  => $authOk,
    'password_hash' => substr($user?->password ?? '', 0, 20) . '...',
]);
