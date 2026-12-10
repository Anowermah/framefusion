<?php

namespace App\Services;

use App\Models\PlatformSetting;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SmsService
{
    /**
     * Normalize Bangladeshi mobile number to 8801XXXXXXXXX format.
     */
    public static function normalizeBdNumber(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if (str_starts_with($digits, '8801') && strlen($digits) === 13) {
            return $digits;
        }
        if (str_starts_with($digits, '01') && strlen($digits) === 11) {
            return '88'.$digits;
        }

        return $digits;
    }

    /**
     * Send an SMS using BulkSMSBD API.
     */
    public function send(string $phone, string $message): bool
    {
        $apiKey = PlatformSetting::get('bulksms_api_key') ?: config('services.bulksmsbd.api_key');
        $senderId = PlatformSetting::get('bulksms_sender_id') ?: config('services.bulksmsbd.sender_id');
        $apiUrl = (string) config('services.bulksmsbd.url', 'https://bulksmsbd.net/api/smsapi');
        $number = self::normalizeBdNumber($phone);

        if (empty($apiKey) || empty($senderId) || empty($number)) {
            Log::warning('BulkSMSBD configuration missing: set BULKSMSBD_API_KEY and BULKSMSBD_SENDER_ID.');

            return false;
        }

        try {
            $response = Http::timeout(10)->get($apiUrl, [
                'api_key' => $apiKey,
                'type' => 'text',
                'number' => $number,
                'senderid' => $senderId,
                'message' => $message,
            ]);

            if ($response->successful()) {
                $body = $response->json();
                if (is_array($body) && isset($body['response_code']) && (int) $body['response_code'] === 202) {
                    return true;
                }

                // Some gateways return plain text or different success codes
                return ! str_contains(strtolower($response->body()), 'error');
            }

            Log::warning('BulkSMSBD API failed', ['status' => $response->status(), 'body' => $response->body()]);

            return false;
        } catch (\Throwable $e) {
            Log::error('BulkSMSBD Exception: '.$e->getMessage());

            return false;
        }
    }
}
