<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HomepageSection;
use App\Models\HomepageItem;

class HomepageContentController extends Controller
{
    /**
     * Get all active homepage sections
     */
    public function getSections()
    {
        try {
            $sections = HomepageSection::active()->ordered()->get();
            
            return response()->json([
                'success' => true,
                'data' => $sections
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch sections',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get section by key
     */
    public function getSectionByKey($key)
    {
        try {
            $section = HomepageSection::active()->byKey($key)->first();
            
            if (!$section) {
                return response()->json([
                    'success' => false,
                    'message' => 'Section not found'
                ], 404);
            }
            
            return response()->json([
                'success' => true,
                'data' => $section
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch section',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get items by type
     */
    public function getItemsByType($type)
    {
        try {
            $items = HomepageItem::active()->byType($type)->ordered()->get();
            
            return response()->json([
                'success' => true,
                'data' => $items
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch items',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all homepage content (sections + items)
     */
    public function getAllContent()
    {
        try {
            $sections = HomepageSection::active()->ordered()->get();
            $items = HomepageItem::active()->ordered()->get();
            
            return response()->json([
                'success' => true,
                'data' => [
                    'sections' => $sections,
                    'items' => $items // Return as flat array, not grouped
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch content',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
