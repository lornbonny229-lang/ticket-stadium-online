<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\HeroBanner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class HeroBannerController extends Controller
{
    /**
     * Get all hero banners (admin view)
     */
    public function index()
    {
        $banners = HeroBanner::ordered()->get()->map(function ($banner) {
            return [
                'id' => $banner->id,
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'image' => $banner->image_url,
                'link_url' => $banner->link_url,
                'link_text' => $banner->link_text,
                'display_order' => $banner->display_order,
                'is_active' => $banner->is_active,
                'created_at' => $banner->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $banner->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $banners,
        ]);
    }

    /**
     * Store a new hero banner
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'link_url' => 'nullable|url|max:255',
            'link_text' => 'nullable|string|max:100',
            'display_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $request->only(['title', 'subtitle', 'link_url', 'link_text', 'display_order', 'is_active']);

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/banners'), $imageName);
            $data['image'] = $imageName;
        }

        $banner = HeroBanner::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Hero banner created successfully',
            'data' => [
                'id' => $banner->id,
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'image' => $banner->image_url,
                'link_url' => $banner->link_url,
                'link_text' => $banner->link_text,
                'display_order' => $banner->display_order,
                'is_active' => $banner->is_active,
            ],
        ], 201);
    }

    /**
     * Get a single hero banner
     */
    public function show($id)
    {
        $banner = HeroBanner::find($id);

        if (!$banner) {
            return response()->json([
                'success' => false,
                'message' => 'Hero banner not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $banner->id,
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'image' => $banner->image_url,
                'link_url' => $banner->link_url,
                'link_text' => $banner->link_text,
                'display_order' => $banner->display_order,
                'is_active' => $banner->is_active,
            ],
        ]);
    }

    /**
     * Update a hero banner
     */
    public function update(Request $request, $id)
    {
        $banner = HeroBanner::find($id);

        if (!$banner) {
            return response()->json([
                'success' => false,
                'message' => 'Hero banner not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'link_url' => 'nullable|url|max:255',
            'link_text' => 'nullable|string|max:100',
            'display_order' => 'nullable|integer|min:0',
            'is_active' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $request->only(['title', 'subtitle', 'link_url', 'link_text', 'display_order', 'is_active']);

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image
            if ($banner->image && file_exists(public_path('uploads/banners/' . $banner->image))) {
                unlink(public_path('uploads/banners/' . $banner->image));
            }

            $image = $request->file('image');
            $imageName = time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/banners'), $imageName);
            $data['image'] = $imageName;
        }

        $banner->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Hero banner updated successfully',
            'data' => [
                'id' => $banner->id,
                'title' => $banner->title,
                'subtitle' => $banner->subtitle,
                'image' => $banner->image_url,
                'link_url' => $banner->link_url,
                'link_text' => $banner->link_text,
                'display_order' => $banner->display_order,
                'is_active' => $banner->is_active,
            ],
        ]);
    }

    /**
     * Delete a hero banner
     */
    public function destroy($id)
    {
        $banner = HeroBanner::find($id);

        if (!$banner) {
            return response()->json([
                'success' => false,
                'message' => 'Hero banner not found',
            ], 404);
        }

        // Delete image file
        if ($banner->image && file_exists(public_path('uploads/banners/' . $banner->image))) {
            unlink(public_path('uploads/banners/' . $banner->image));
        }

        $banner->delete();

        return response()->json([
            'success' => true,
            'message' => 'Hero banner deleted successfully',
        ]);
    }

    /**
     * Toggle banner active status
     */
    public function toggleActive($id)
    {
        $banner = HeroBanner::find($id);

        if (!$banner) {
            return response()->json([
                'success' => false,
                'message' => 'Hero banner not found',
            ], 404);
        }

        $banner->is_active = !$banner->is_active;
        $banner->save();

        return response()->json([
            'success' => true,
            'message' => 'Hero banner status updated successfully',
            'data' => [
                'id' => $banner->id,
                'is_active' => $banner->is_active,
            ],
        ]);
    }
}
