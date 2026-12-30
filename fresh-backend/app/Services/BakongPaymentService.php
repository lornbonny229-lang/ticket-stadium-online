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
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BakongPaymentService
{
    /** The Bakong account customers pay into. Empty until the admin saves one. */
    public function accountId(): string
    {
        return trim((string) SiteSetting::get('bakong_account_number', ''));
    }

    /**
     * Generate an individual KHQR for one booking using the official SDK.
     * The bill number makes each booking's QR, and so its md5, different.
     */
    public function generateIndividualQr(float $amount, string $billNumber): array
    {
        $accountId    = $this->accountId();
        $merchantName = mb_substr(SiteSetting::get('bakong_merchant_name') ?: 'EasyTicket', 0, 25);
        $expirationTimestamp = strval(floor(microtime(true) * 1000) + 10 * 60 * 1000);

        $info = new IndividualInfo(
            bakongAccountID: $accountId,
            merchantName: $merchantName,
            merchantCity: 'PHNOM PENH',
            currency: KHQRData::CURRENCY_USD,
            amount: $amount,
            billNumber: $billNumber,
            expirationTimestamp: $expirationTimestamp
        );

        $result = BakongKHQR::generateIndividual($info);
        $qrString = $result->data['qr'] ?? '';

        return [
            'md5'            => $result->data['md5'] ?? '',
            'qr_image'       => $this->generateQrBase64($qrString),
            'merchant_name'  => $merchantName,
            'account_number' => $accountId,
        ];
    }

    /**
     * Ask Bakong whether this QR was paid. True only if the right amount in
     * dollars reached our account. Always false without BAKONG_API_TOKEN.
     */
    public function isPaid(string $md5, float $amount): bool
    {
        $token = config('services.bakong.token');
        if (!$token) {
            return false;
        }

        try {
            $response = Http::withToken($token)->timeout(8)->post(
                config('services.bakong.url') . '/v1/check_transaction_by_md5',
                ['md5' => $md5]
            );
        } catch (\Exception $e) {
            Log::error('Bakong payment check failed: ' . $e->getMessage());
            return false;
        }

        if (!$response->successful() || $response->json('responseCode') !== 0) {
            return false;
        }

        return $response->json('data.currency') === 'USD'
            && $response->json('data.toAccountId') === $this->accountId()
            && (float) $response->json('data.amount') >= round($amount, 2);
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
}
