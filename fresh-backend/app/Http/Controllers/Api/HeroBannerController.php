<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HeroBanner;

class HeroBannerController extends Controller
{
    /**
     * Get all active hero banners for public display
     */
    public function index()
    {
        $banners = HeroBanner::active()
            ->ordered()
            ->get()
            ->map(function ($banner) {
                return [
                    'id' => $banner->id,
                    'title' => $banner->title,
                    'subtitle' => $banner->subtitle,
                    'image' => $banner->image_url,
                    'link_url' => $banner->link_url,
                    'link_text' => $banner->link_text,
                    'display_order' => $banner->display_order,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $banners,
        ]);
    }
}
