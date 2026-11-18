<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;

class PaymentSettingsController extends Controller
{
    private array $bakongKeys = [
        'bakong_merchant_id',
        'bakong_merchant_name',
        'bakong_account_number',
        'bakong_bank_name',
        'bakong_qr_description',
        'telegram_chat_id',
    ];

    public function index()
    {
        $settings = [];
        foreach ($this->bakongKeys as $key) {
            $settings[$key] = SiteSetting::get($key, '');
        }
        return response()->json(['success' => true, 'data' => $settings]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'bakong_merchant_id'    => 'nullable|string|max:50',
            'bakong_merchant_name'  => 'nullable|string|max:100',
            'bakong_account_number' => 'nullable|string|max:100',
            'bakong_bank_name'      => 'nullable|string|max:100',
            'bakong_qr_description' => 'nullable|string|max:100',
            'telegram_chat_id'      => 'nullable|string|max:50',
        ]);

        foreach ($data as $key => $value) {
            if (!is_null($value)) {
                SiteSetting::set($key, $value);
            }
        }

        // If telegram_chat_id was provided, also update .env value at runtime
        if (!empty($data['telegram_chat_id'])) {
            // Update the running env (non-persistent across restarts — persistent value is in SiteSetting)
        }

        return response()->json(['success' => true, 'message' => 'Payment settings updated']);
    }
}
