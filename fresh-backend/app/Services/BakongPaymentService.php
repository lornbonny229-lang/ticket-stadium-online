<?php

namespace App\Services;

use App\Models\SiteSetting;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Endroid\QrCode\Color\Color;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel\ErrorCorrectionLevelMedium;
use Endroid\QrCode\RoundBlockSizeMode\RoundBlockSizeModeMargin;

class BakongPaymentService
{
    public function getMerchantSettings(): array
    {
        return [
            'merchant_id'    => SiteSetting::get('bakong_merchant_id', 'MERCHANT001'),
            'merchant_name'  => SiteSetting::get('bakong_merchant_name', 'EasyTicket'),
            'account_number' => SiteSetting::get('bakong_account_number', '012345678@aclb'),
            'bank_name'      => SiteSetting::get('bakong_bank_name', 'ABA Bank'),
            'description'    => SiteSetting::get('bakong_qr_description', 'Ticket Payment'),
        ];
    }

    /**
     * Build a simplified KHQR / EMV-like QR string for Bakong.
     * Format follows the Bakong KHQR spec (simplified merchant-presented mode).
     */
    public function buildKhqrString(float $amount, string $currency = 'USD', ?string $description = null): string
    {
        $s = $this->getMerchantSettings();
        $desc = $description ?? $s['description'];
        $currencyCode = strtoupper($currency) === 'KHR' ? '116' : '840';
        $amountStr = number_format($amount, 2, '.', '');

        // EMV QR Code Specification (simplified KHQR)
        $data  = '000201';                             // Payload Format Indicator
        $data .= '010212';                             // Point of Initiation Method: dynamic
        // Merchant Account Information (tag 29 for Bakong)
        $accountInfo = '0010bakong.com.kh'
            . '0115' . str_pad(strlen($s['account_number']), 2, '0', STR_PAD_LEFT) . $s['account_number']
            . '0208' . str_pad(strlen($s['merchant_id']), 2, '0', STR_PAD_LEFT) . $s['merchant_id'];
        $data .= '29' . str_pad(strlen($accountInfo), 2, '0', STR_PAD_LEFT) . $accountInfo;
        $data .= '52047922';                           // Merchant Category Code: ticket sales
        $data .= '5303' . $currencyCode;               // Transaction Currency
        $data .= '54' . str_pad(strlen($amountStr), 2, '0', STR_PAD_LEFT) . $amountStr; // Amount
        $data .= '5802KH';                             // Country Code
        $merchantNameField = $s['merchant_name'];
        $data .= '59' . str_pad(strlen($merchantNameField), 2, '0', STR_PAD_LEFT) . $merchantNameField;
        $descField = substr($desc, 0, 25);
        $descTlv = '08' . str_pad(strlen($descField), 2, '0', STR_PAD_LEFT) . $descField;
        $data .= '62' . str_pad(strlen($descTlv), 2, '0', STR_PAD_LEFT) . $descTlv;
        $data .= '6304';                               // CRC placeholder
        $data .= $this->crc16($data);                  // Append CRC

        return $data;
    }

    /**
     * Generate base64 PNG QR code from a string.
     */
    public function generateQrBase64(string $content, int $size = 300): string
    {
        $qrCode = new QrCode(
            data: $content,
            encoding: new Encoding('UTF-8'),
            errorCorrectionLevel: new ErrorCorrectionLevelMedium(),
            size: $size,
            margin: 10,
            roundBlockSizeMode: new RoundBlockSizeModeMargin(),
            foregroundColor: new Color(0, 0, 0),
            backgroundColor: new Color(255, 255, 255),
        );

        $writer = new PngWriter();
        $result = $writer->write($qrCode);
        return 'data:image/png;base64,' . base64_encode($result->getString());
    }

    /**
     * CRC16-CCITT (0xFFFF) as required by EMV QR spec.
     */
    private function crc16(string $data): string
    {
        $crc = 0xFFFF;
        for ($i = 0; $i < strlen($data); $i++) {
            $crc ^= ord($data[$i]) << 8;
            for ($j = 0; $j < 8; $j++) {
                if ($crc & 0x8000) {
                    $crc = ($crc << 1) ^ 0x1021;
                } else {
                    $crc <<= 1;
                }
                $crc &= 0xFFFF;
            }
        }
        return strtoupper(str_pad(dechex($crc), 4, '0', STR_PAD_LEFT));
    }
}
