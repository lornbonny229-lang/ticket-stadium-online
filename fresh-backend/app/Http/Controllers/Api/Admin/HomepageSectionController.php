<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\HomepageSection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class HomepageSectionController extends Controller
{
    public function index()
    {
        try {
            $sections = HomepageSection::ordered()->get();
            return response()->json(['success' => true, 'data' => $sections]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to fetch sections', 'error' => $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        try {
            $section = HomepageSection::findOrFail($id);
            return response()->json(['success' => true, 'data' => $section]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Section not found'], 404);
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'section_key' => 'required|string|unique:homepage_sections,section_key',
            'title'        => 'nullable|string|max:255',
            'subtitle'     => 'nullable|string',
            'description'  => 'nullable|string',
            'image'        => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'display_order' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors'  => $validator->errors()->toArray()
            ], 422);
        }

        try {
            $data = $request->except(['image', 'buttons', 'is_active']);
            $data['is_active'] = filter_var($request->input('is_active', true), FILTER_VALIDATE_BOOLEAN);

            // Decode buttons JSON string sent from FormData
            if ($request->has('buttons')) {
                $buttons = $request->input('buttons');
                $data['buttons'] = is_string($buttons) ? json_decode($buttons, true) : $buttons;
            }

            // Handle image upload
            if ($request->hasFile('image')) {
                $image    = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $image->move(public_path('uploads/homepage'), $filename);
                $data['image_path'] = '/uploads/homepage/' . $filename;
            }

            // Ensure upload directory exists
            if (!file_exists(public_path('uploads/homepage'))) {
                mkdir(public_path('uploads/homepage'), 0775, true);
            }

            $section = HomepageSection::create($data);

            return response()->json(['success' => true, 'message' => 'Section created successfully', 'data' => $section], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to create section', 'error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'section_key'  => 'sometimes|string|unique:homepage_sections,section_key,' . $id,
            'title'        => 'nullable|string|max:255',
            'subtitle'     => 'nullable|string',
            'description'  => 'nullable|string',
            'image'        => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'display_order' => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            $section = HomepageSection::findOrFail($id);
            $data = $request->except(['image', 'buttons', 'is_active']);
            $data['is_active'] = filter_var($request->input('is_active', $section->is_active), FILTER_VALIDATE_BOOLEAN);

            // Decode buttons JSON string sent from FormData
            if ($request->has('buttons')) {
                $buttons = $request->input('buttons');
                $data['buttons'] = is_string($buttons) ? json_decode($buttons, true) : $buttons;
            }

            // Handle image upload
            if ($request->hasFile('image')) {
                // Delete old image
                if ($section->image_path && file_exists(public_path($section->image_path))) {
                    unlink(public_path($section->image_path));
                }
                $image    = $request->file('image');
                $filename = time() . '_' . $image->getClientOriginalName();
                $image->move(public_path('uploads/homepage'), $filename);
                $data['image_path'] = '/uploads/homepage/' . $filename;
            }

            $section->update($data);

            return response()->json(['success' => true, 'message' => 'Section updated successfully', 'data' => $section]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to update section', 'error' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $section = HomepageSection::findOrFail($id);
            if ($section->image_path && file_exists(public_path($section->image_path))) {
                unlink(public_path($section->image_path));
            }
            $section->delete();
            return response()->json(['success' => true, 'message' => 'Section deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to delete section', 'error' => $e->getMessage()], 500);
        }
    }

    public function toggleActive($id)
    {
        try {
            $section = HomepageSection::findOrFail($id);
            $section->is_active = !$section->is_active;
            $section->save();
            return response()->json(['success' => true, 'message' => 'Section status updated', 'data' => $section]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to update status', 'error' => $e->getMessage()], 500);
        }
    }
}
