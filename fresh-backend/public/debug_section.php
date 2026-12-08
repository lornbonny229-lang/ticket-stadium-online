<?php
// Quick debug: check what sections exist and test creating one
define('LARAVEL_START', microtime(true));
require __DIR__.'/../vendor/autoload.php';
$app = require_once __DIR__.'/../bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

header('Content-Type: application/json');

$action = $_GET['action'] ?? 'list';

if ($action === 'list') {
    $sections = \App\Models\HomepageSection::all(['id','section_key','title','is_active']);
    echo json_encode(['sections' => $sections, 'count' => count($sections)]);
}

if ($action === 'create') {
    try {
        $section = \App\Models\HomepageSection::create([
            'section_key' => 'debug_test_' . time(),
            'title' => 'Debug Test',
            'is_active' => true,
            'display_order' => 0,
        ]);
        echo json_encode(['success' => true, 'id' => $section->id]);
    } catch (\Exception $e) {
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
}

if ($action === 'delete_test') {
    \App\Models\HomepageSection::where('section_key', 'like', 'test_%')
        ->orWhere('section_key', 'like', 'debug_%')
        ->delete();
    echo json_encode(['deleted' => true]);
}
