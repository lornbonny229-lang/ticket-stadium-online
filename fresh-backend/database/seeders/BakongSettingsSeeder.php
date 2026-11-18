<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class BakongSettingsSeeder extends Seeder
{
    public function run(): void
    {
        SiteSetting::set('bakong_merchant_id',    'EASYTICKET001');
        SiteSetting::set('bakong_merchant_name',  'EasyTicket');
        SiteSetting::set('bakong_account_number', 'easyticket@aclb');
        SiteSetting::set('bakong_bank_name',      'ABA Bank');
        SiteSetting::set('bakong_qr_description', 'Ticket Payment');
        SiteSetting::set('telegram_chat_id',      '');
    }
}
