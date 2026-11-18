<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PromotionalOffer;

class PromotionalOfferController extends Controller
{
    /**
     * Get all active and valid promotional offers for public display
     */
    public function index()
    {
        $offers = PromotionalOffer::active()
            ->valid()
            ->ordered()
            ->get()
            ->map(function ($offer) {
                return [
                    'id' => $offer->id,
                    'title' => $offer->title,
                    'description' => $offer->description,
                    'discount_text' => $offer->discount_text,
                    'badge_text' => $offer->badge_text,
                    'badge_color' => $offer->badge_color,
                    'image' => $offer->image_url,
                    'code' => $offer->code,
                    'valid_from' => $offer->valid_from?->format('Y-m-d'),
                    'valid_until' => $offer->valid_until?->format('Y-m-d'),
                    'display_order' => $offer->display_order,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $offers,
        ]);
    }
}
