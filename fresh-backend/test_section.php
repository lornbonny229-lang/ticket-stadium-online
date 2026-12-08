<?php
// Get admin token first
$loginResponse = json_decode(file_get_contents('http://localhost:8000/api/auth/login', false, stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Content-Type: application/json\r\n",
        'content' => json_encode(['email' => 'admin@stadium.com', 'password' => 'password']),
    ]
])), true);

$token = $loginResponse['data']['token'] ?? null;
echo "Token: " . ($token ? substr($token, 0, 20) . '...' : 'FAILED') . "\n";
if (!$token) { echo json_encode($loginResponse); exit; }

// Test creating a section
$boundary = uniqid();
$body = "--$boundary\r\n";
$body .= "Content-Disposition: form-data; name=\"section_key\"\r\n\r\ntest_key_123\r\n";
$body .= "--$boundary\r\n";
$body .= "Content-Disposition: form-data; name=\"title\"\r\n\r\nTest Title\r\n";
$body .= "--$boundary\r\n";
$body .= "Content-Disposition: form-data; name=\"is_active\"\r\n\r\n1\r\n";
$body .= "--$boundary\r\n";
$body .= "Content-Disposition: form-data; name=\"display_order\"\r\n\r\n0\r\n";
$body .= "--$boundary--\r\n";

$response = file_get_contents('http://localhost:8000/api/admin/homepage/sections', false, stream_context_create([
    'http' => [
        'method' => 'POST',
        'header' => "Authorization: Bearer $token\r\nContent-Type: multipart/form-data; boundary=$boundary\r\n",
        'content' => $body,
    ]
]));

echo "Response: " . $response . "\n";
