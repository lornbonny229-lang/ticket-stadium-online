<?php

namespace App\Services;

use App\Models\SiteSetting;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Endroid\QrCode\Color\Color;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel\ErrorCorrectionLevelMedium;
use Endroid\QrCode\RoundBlockSizeMode\RoundBlockSizeModeMargin;
use KHQR\BakongKHQR;
use KHQR\Models\IndividualInfo;
use KHQR\Helpers\KHQRData;
use Illuminate\Support\Facades\Log;

class BakongPaymentService
{
    /**
     * Generate an individual KHQR using the official SDK.
     * Returns ['qr_string' => string, 'md5' => string, 'qr_image' => string]
     */
    public function generateIndividualQr(float $amount): array
    {
        $accountId    = SiteSetting::get('bakong_account_number', 'easyticket@aclb');
        $merchantName = SiteSetting::get('bakong_merchant_name', 'EasyTicket');
        $expirationTimestamp = strval(floor(microtime(true) * 1000) + 10 * 60 * 1000);

        $info = new IndividualInfo(
            bakongAccountID: $accountId,
            merchantName: $merchantName,
            merchantCity: 'PHNOM PENH',
            currency: KHQRData::CURRENCY_USD,
            amount: $amount,
            expirationTimestamp: $expirationTimestamp
        );

        $result = BakongKHQR::generateIndividual($info);

        $qrString = $result->data['qr'] ?? '';
        $md5      = $result->data['md5'] ?? '';

        $qrImage = $this->generateQrBase64($qrString);

        return [
            'qr_string'      => $qrString,
            'md5'            => $md5,
            'qr_image'       => $qrImage,
            'merchant_name'  => $merchantName,
            'account_number' => $accountId,
        ];
    }

    /**
     * Check if a Bakong transaction has been paid by its MD5 hash.
     * Returns the raw response array from the Bakong API.
     */
    public function checkTransactionByMD5(string $md5): array
    {
        try {
            $token = env('BAKONG_API_TOKEN', '');
            $bakong = new BakongKHQR($token);
            $response = $bakong->checkTransactionByMD5($md5);
            return (array) $response;
        } catch (\Exception $e) {
            Log::error('Bakong checkTransactionByMD5 failed: ' . $e->getMessage());
            return ['responseCode' => -1, 'responseMessage' => $e->getMessage(), 'data' => null];
        }
    }

    /**
     * Generate base64 PNG QR code image from a KHQR string.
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
     * Legacy merchant settings accessor (kept for compatibility).
     */
    public function getMerchantSettings(): array
    {
        return [
            'merchant_name'  => SiteSetting::get('bakong_merchant_name', 'EasyTicket'),
            'account_number' => SiteSetting::get('bakong_account_number', 'easyticket@aclb'),
        ];
    }
}
