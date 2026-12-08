<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Stadium;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class StadiumController extends Controller
{
    public function index()
    {
        $stadiums = Stadium::withCount(['events', 'seats'])->get();

        return response()->json([
            'success' => true,
            'data' => $stadiums
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'stadium_name' => 'required|string|max:255',
            'location' => 'required|string|max:255',
            'capacity' => 'required|integer|min:1',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $stadium = Stadium::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Stadium created successfully',
            'data' => $stadium
        ], 201);
    }

    public function show($id)
    {
        $stadium = Stadium::with('events')->withCount('seats')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $stadium
        ]);
    }

    public function update(Request $request, $id)
    {
        $stadium = Stadium::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'stadium_name' => 'sometimes|string|max:255',
            'location' => 'sometimes|string|max:255',
            'capacity' => 'sometimes|integer|min:1',
            'description' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $stadium->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Stadium updated successfully',
            'data' => $stadium
        ]);
    }

    public function destroy($id)
    {
        $stadium = Stadium::findOrFail($id);
        $stadium->delete();

        return response()->json([
            'success' => true,
            'message' => 'Stadium deleted successfully'
        ]);
    }
}
