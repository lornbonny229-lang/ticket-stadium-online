<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Seat;
use App\Models\Stadium;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class SeatController extends Controller
{
    public function index(Request $request)
    {
        $query = Seat::with('stadium');

        if ($request->has('stadium_id')) {
            $query->where('stadium_id', $request->stadium_id);
        }

        $seats = $query->get();

        return response()->json([
            'success' => true,
            'data' => $seats
        ]);
    }

    public function generateSeats(Request $request, $stadiumId = null)
    {
        // If stadiumId is in the route, use it; otherwise get from request body
        $stadiumIdToUse = $stadiumId ?? $request->stadium_id;
        
        $validator = Validator::make(array_merge($request->all(), ['stadium_id' => $stadiumIdToUse]), [
            'stadium_id' => 'required|exists:stadiums,id',
            'sections' => 'required|array',
            'sections.*.name' => 'required|string',
            'sections.*.type' => 'required|in:VIP,Regular',
            'sections.*.rows' => 'required|integer|min:1',
            'sections.*.seats_per_row' => 'required|integer|min:1',
            'sections.*.price' => 'sometimes|nullable|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            DB::beginTransaction();

            $stadium = Stadium::findOrFail($stadiumIdToUse);

            // Delete existing seats for this stadium so we can regenerate cleanly
            Seat::where('stadium_id', $stadium->id)->delete();

            $rows = [];
            $now  = now();

            foreach ($request->sections as $section) {
                $defaultPrice = ($section['type'] === 'VIP') ? 50.00 : 20.00;
                $price        = isset($section['price']) && $section['price'] !== null && $section['price'] !== ''
                    ? (float) $section['price']
                    : $defaultPrice;

                for ($row = 1; $row <= $section['rows']; $row++) {
                    for ($seatNum = 1; $seatNum <= $section['seats_per_row']; $seatNum++) {
                        $rows[] = [
                            'stadium_id'  => $stadium->id,
                            'seat_number' => $section['name'] . '-R' . $row . '-S' . str_pad($seatNum, 2, '0', STR_PAD_LEFT),
                            'section'     => $section['name'],
                            'seat_type'   => $section['type'],
                            'status'      => 'available',
                            'price'       => $price,
                            'created_at'  => $now,
                            'updated_at'  => $now,
                        ];
                    }
                }
            }

            // Bulk insert in chunks for performance
            foreach (array_chunk($rows, 200) as $chunk) {
                DB::table('seats')->insert($chunk);
            }

            DB::commit();

            $generatedSeats = Seat::where('stadium_id', $stadium->id)->get();

            return response()->json([
                'success' => true,
                'message' => count($rows) . ' seats generated successfully',
                'data'    => $generatedSeats
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Seat generation failed: ' . $e->getMessage()
            ], 500);
        }
    }

    public function updateStatus(Request $request, $id)
    {
        $seat = Seat::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:available,reserved,booked',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $seat->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Seat status updated successfully',
            'data' => $seat
        ]);
    }

    public function destroy($id)
    {
        $seat = Seat::findOrFail($id);
        $seat->delete();

        return response()->json([
            'success' => true,
            'message' => 'Seat deleted successfully'
        ]);
    }

    public function update(Request $request, $id)
    {
        $seat = Seat::findOrFail($id);
        $validator = Validator::make($request->all(), [
            'seat_type' => 'sometimes|in:VIP,Regular',
            'price'     => 'sometimes|nullable|numeric|min:0',
            'status'    => 'sometimes|in:available,reserved,booked',
        ]);
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }
        $seat->update($request->only(['seat_type', 'price', 'status']));
        return response()->json(['success' => true, 'message' => 'Seat updated successfully', 'data' => $seat]);
    }

    public function bulkUpdate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'seat_ids'   => 'required|array|min:1',
            'seat_ids.*' => 'integer|exists:seats,id',
            'seat_type'  => 'sometimes|in:VIP,Regular',
            'price'      => 'sometimes|nullable|numeric|min:0',
            'status'     => 'sometimes|in:available,reserved,booked',
        ]);
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Validation error', 'errors' => $validator->errors()], 422);
        }
        $updates = $request->only(['seat_type', 'price', 'status']);
        if (empty($updates)) {
            return response()->json(['success' => false, 'message' => 'No fields to update'], 422);
        }
        Seat::whereIn('id', $request->seat_ids)->update($updates);
        $seats = Seat::whereIn('id', $request->seat_ids)->get();
        return response()->json(['success' => true, 'message' => count($request->seat_ids) . ' seats updated', 'data' => $seats]);
    }
}
