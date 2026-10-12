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
            $generatedSeats = [];

            foreach ($request->sections as $section) {
                for ($row = 1; $row <= $section['rows']; $row++) {
                    for ($seat = 1; $seat <= $section['seats_per_row']; $seat++) {
                        $seatNumber = $section['name'] . '-R' . $row . '-S' . $seat;
                        
                        $createdSeat = Seat::create([
                            'stadium_id' => $stadium->id,
                            'seat_number' => $seatNumber,
                            'section' => $section['name'],
                            'seat_type' => $section['type'],
                            'status' => 'available',
                        ]);

                        $generatedSeats[] = $createdSeat;
                    }
                }
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => count($generatedSeats) . ' seats generated successfully',
                'data' => $generatedSeats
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
}
