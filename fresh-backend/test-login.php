<?php

// Test login functionality
$url = 'http://localhost:8000/api/auth/login';
$data = [
    'email' => 'admin@stadium.com',
    'password' => 'password'
];

$options = [
    'http' => [
        'header'  => "Content-Type: application/json\r\nAccept: application/json\r\n",
        'method'  => 'POST',
        'content' => json_encode($data),
        'ignore_errors' => true
    ]
];

$context  = stream_context_create($options);
$result = file_get_contents($url, false, $context);

echo "Response from login API:\n";
echo $result;
echo "\n\nParsed response:\n";
$response = json_decode($result, true);
print_r($response);

if (isset($response['success']) && $response['success']) {
    echo "\n✓ Login successful!\n";
    echo "User: " . $response['data']['user']['name'] . "\n";
    echo "Role: " . $response['data']['user']['role'] . "\n";
    echo "Token: " . substr($response['data']['token'], 0, 20) . "...\n";
} else {
    echo "\n✗ Login failed!\n";
    echo "Message: " . ($response['message'] ?? 'Unknown error') . "\n";
}
