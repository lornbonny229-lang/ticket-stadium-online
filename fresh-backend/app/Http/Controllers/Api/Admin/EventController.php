<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EventController extends Controller
{
    public function index()
    {
        $events = Event::with('stadium')->withCount('bookings')->orderBy('event_date', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $events
        ]);
    }

    public function store(Request $request)
    {
        // Log incoming data for debugging
        \Log::info('Event creation attempt', ['data' => $request->all()]);
        
        $validator = Validator::make($request->all(), [
            'stadium_id' => 'required|exists:stadiums,id',
            'event_name' => 'required|string|max:255',
            'sport_type' => 'sometimes|in:football,volleyball',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'start_time' => 'required',
            'end_time' => 'required',
            'ticket_price' => 'required|numeric|min:0',
            'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
            'event_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            \Log::error('Event validation failed', ['errors' => $validator->errors()]);
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $eventData = $request->except('event_image');
            
            // Handle image upload if present
            if ($request->hasFile('event_image')) {
                $image = $request->file('event_image');
                $imageName = time() . '_' . $image->getClientOriginalName();
                $image->move(public_path('uploads/events'), $imageName);
                $eventData['event_image'] = '/uploads/events/' . $imageName;
            }
            
            // Set default status if not provided
            if (!isset($eventData['status'])) {
                $eventData['status'] = 'upcoming';
            }

            $event = Event::create($eventData);

            return response()->json([
                'success' => true,
                'message' => 'Event created successfully',
                'data' => $event->load('stadium')
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Event creation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to create event: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show($id)
    {
        $event = Event::with(['stadium', 'bookings'])->withCount('bookings')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $event
        ]);
    }

    public function update(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'stadium_id' => 'sometimes|exists:stadiums,id',
            'event_name' => 'sometimes|string|max:255',
            'sport_type' => 'sometimes|in:football,volleyball',
            'description' => 'nullable|string',
            'event_date' => 'sometimes|date',
            'start_time' => 'sometimes',
            'end_time' => 'sometimes',
            'ticket_price' => 'sometimes|numeric|min:0',
            'status' => 'sometimes|in:upcoming,ongoing,completed,cancelled',
            'event_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $eventData = $request->except('event_image', '_method');
        
        // Handle image upload if present
        if ($request->hasFile('event_image')) {
            // Delete old image if exists
            if ($event->event_image && file_exists(public_path($event->event_image))) {
                unlink(public_path($event->event_image));
            }
            
            $image = $request->file('event_image');
            $imageName = time() . '_' . $image->getClientOriginalName();
            $image->move(public_path('uploads/events'), $imageName);
            $eventData['event_image'] = '/uploads/events/' . $imageName;
        }

        $event->update($eventData);

        return response()->json([
            'success' => true,
            'message' => 'Event updated successfully',
            'data' => $event->load('stadium')
        ]);
    }

    public function destroy($id)
    {
        $event = Event::findOrFail($id);
        $event->delete();

        return response()->json([
            'success' => true,
            'message' => 'Event deleted successfully'
        ]);
    }

    public function updateStatus(Request $request, $id)
    {
        $event = Event::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:upcoming,ongoing,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $event->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Event status updated successfully',
            'data' => $event
        ]);
    }

    public function getAvailableSeats($id)
    {
        try {
            $event = Event::with('stadium.seats')->findOrFail($id);
            
            $bookedSeatIds = \App\Models\BookingDetail::whereHas('booking', function ($query) use ($id) {
                $query->where('event_id', $id)
                      ->whereIn('booking_status', ['pending', 'confirmed']);
            })->pluck('seat_id')->toArray();

            $availableSeats = $event->stadium->seats()
                ->whereNotIn('id', $bookedSeatIds)
                ->where('status', 'available')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $availableSeats
            ]);
        } catch (\Exception $e) {
            \Log::error('Get available seats failed', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to get available seats: ' . $e->getMessage()
            ], 500);
        }
    }
}
