<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\HomepageItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class HomepageItemController extends Controller
{
    /**
     * Get all items (optionally filtered by type)
     */
    public function index(Request $request)
    {
        try {
            $query = HomepageItem::query();

            if ($request->has('type')) {
                $query->byType($request->type);
            }

            if ($request->has('category')) {
                $query->byCategory($request->category);
            }

            $items = $query->ordered()->get();
            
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
     * Get single item
     */
    public function show($id)
    {
        try {
            $item = HomepageItem::findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => $item
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Item not found'
            ], 404);
        }
    }

    /**
     * Create new item
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'section_type' => 'required|string',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'price' => 'nullable|string',
            'category' => 'nullable|string',
            'link_url' => 'nullable|string',
            'link_text' => 'nullable|string',
            'extra_data' => 'nullable|array',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $data = $request->except('image');

            // Handle image upload
            if ($request->hasFile('image')) {
                $image = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $path = $image->move(public_path('uploads/homepage/items'), $filename);
                $data['image_path'] = '/uploads/homepage/items/' . $filename;
            }

            $item = HomepageItem::create($data);

            return response()->json([
                'success' => true,
                'message' => 'Item created successfully',
                'data' => $item
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update item
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'section_type' => 'sometimes|string',
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'price' => 'nullable|string',
            'category' => 'nullable|string',
            'link_url' => 'nullable|string',
            'link_text' => 'nullable|string',
            'extra_data' => 'nullable|array',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $item = HomepageItem::findOrFail($id);
            $data = $request->except('image');

            // Handle image upload
            if ($request->hasFile('image')) {
                // Delete old image
                if ($item->image_path && file_exists(public_path($item->image_path))) {
                    unlink(public_path($item->image_path));
                }

                $image = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $path = $image->move(public_path('uploads/homepage/items'), $filename);
                $data['image_path'] = '/uploads/homepage/items/' . $filename;
            }

            $item->update($data);

            return response()->json([
                'success' => true,
                'message' => 'Item updated successfully',
                'data' => $item
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete item
     */
    public function destroy($id)
    {
        try {
            $item = HomepageItem::findOrFail($id);

            // Delete image file
            if ($item->image_path && file_exists(public_path($item->image_path))) {
                unlink(public_path($item->image_path));
            }

            $item->delete();

            return response()->json([
                'success' => true,
                'message' => 'Item deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete item',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Toggle item active status
     */
    public function toggleActive($id)
    {
        try {
            $item = HomepageItem::findOrFail($id);
            $item->is_active = !$item->is_active;
            $item->save();

            return response()->json([
                'success' => true,
                'message' => 'Item status updated',
                'data' => $item
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update status',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
