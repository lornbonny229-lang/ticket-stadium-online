<?php
// Check installed packages
echo "=== Vendor check ===\n";
echo "endroid/qr-code: " . (is_dir(__DIR__ . '/vendor/endroid') ? "INSTALLED" : "NOT INSTALLED") . "\n";
echo "barryvdh/laravel-dompdf: " . (is_dir(__DIR__ . '/vendor/barryvdh') ? "INSTALLED" : "NOT INSTALLED") . "\n";
echo "\n";

// Check Telegram
echo "=== Telegram getUpdates ===\n";
$token = '8320106959:AAEqedwfOpcxZFszxrQIem-unBa7iDnMAcw';
$url = "https://api.telegram.org/bot{$token}/getUpdates";
$ctx = stream_context_create(['http' => ['timeout' => 10]]);
$resp = @file_get_contents($url, false, $ctx);
if ($resp === false) {
    echo "ERROR: Could not reach Telegram API\n";
} else {
    $data = json_decode($resp, true);
    echo "OK: " . json_encode($data, JSON_PRETTY_PRINT) . "\n";
    if (!empty($data['result'])) {
        foreach ($data['result'] as $update) {
            $chatId = $update['message']['chat']['id'] ?? ($update['channel_post']['chat']['id'] ?? null);
            if ($chatId) {
                echo "\n>>> CHAT ID FOUND: $chatId\n";
                break;
            }
        }
    } else {
        echo "\n>>> No updates yet — TELEGRAM_CHAT_ID left blank\n";
    }
}
