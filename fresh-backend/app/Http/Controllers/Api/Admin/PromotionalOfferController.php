<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PromotionalOffer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PromotionalOfferController extends Controller
{
    /**
     * Get all promotional offers (admin view)
     */
    public function index()
    {
        $offers = PromotionalOffer::ordered()->get()->map(function ($offer) {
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
                'is_active' => $offer->is_active,
                'is_valid' => $offer->is_valid,
                'created_at' => $offer->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $offer->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $offers,
        ]);
    }

    /**
     * Store a new promotional offer
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'discount_text' => 'required|string|max:100',
            'badge_text' => 'nullable|string|max:50',
            'badge_color' => 'nullable|string|max:50',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'code' => 'nullable|string|max:50',
            'valid_from' => 'nullable|date',
            'valid_until' => 'nullable|date|after_or_equal:valid_from',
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

        $data = $request->only([
            'title', 'description', 'discount_text', 'badge_text', 'badge_color',
            'code', 'valid_from', 'valid_until', 'display_order', 'is_active'
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            $image = $request->file('image');
            $imageName = time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/offers'), $imageName);
            $data['image'] = $imageName;
        }

        $offer = PromotionalOffer::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Promotional offer created successfully',
            'data' => [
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
                'is_active' => $offer->is_active,
            ],
        ], 201);
    }

    /**
     * Get a single promotional offer
     */
    public function show($id)
    {
        $offer = PromotionalOffer::find($id);

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'Promotional offer not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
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
                'is_active' => $offer->is_active,
            ],
        ]);
    }

    /**
     * Update a promotional offer
     */
    public function update(Request $request, $id)
    {
        $offer = PromotionalOffer::find($id);

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'Promotional offer not found',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'discount_text' => 'required|string|max:100',
            'badge_text' => 'nullable|string|max:50',
            'badge_color' => 'nullable|string|max:50',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048',
            'code' => 'nullable|string|max:50',
            'valid_from' => 'nullable|date',
            'valid_until' => 'nullable|date|after_or_equal:valid_from',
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

        $data = $request->only([
            'title', 'description', 'discount_text', 'badge_text', 'badge_color',
            'code', 'valid_from', 'valid_until', 'display_order', 'is_active'
        ]);

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image
            if ($offer->image && file_exists(public_path('uploads/offers/' . $offer->image))) {
                unlink(public_path('uploads/offers/' . $offer->image));
            }

            $image = $request->file('image');
            $imageName = time() . '_' . uniqid() . '.' . $image->getClientOriginalExtension();
            $image->move(public_path('uploads/offers'), $imageName);
            $data['image'] = $imageName;
        }

        $offer->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Promotional offer updated successfully',
            'data' => [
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
                'is_active' => $offer->is_active,
            ],
        ]);
    }

    /**
     * Delete a promotional offer
     */
    public function destroy($id)
    {
        $offer = PromotionalOffer::find($id);

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'Promotional offer not found',
            ], 404);
        }

        // Delete image file
        if ($offer->image && file_exists(public_path('uploads/offers/' . $offer->image))) {
            unlink(public_path('uploads/offers/' . $offer->image));
        }

        $offer->delete();

        return response()->json([
            'success' => true,
            'message' => 'Promotional offer deleted successfully',
        ]);
    }

    /**
     * Toggle offer active status
     */
    public function toggleActive($id)
    {
        $offer = PromotionalOffer::find($id);

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'Promotional offer not found',
            ], 404);
        }

        $offer->is_active = !$offer->is_active;
        $offer->save();

        return response()->json([
            'success' => true,
            'message' => 'Promotional offer status updated successfully',
            'data' => [
                'id' => $offer->id,
                'is_active' => $offer->is_active,
            ],
        ]);
    }
}
