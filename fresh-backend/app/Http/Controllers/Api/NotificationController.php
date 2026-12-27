<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        $query = Notification::query()->orderBy('created_at', 'desc');

        if ($user->role === 'admin') {
            $query->with('user:id,name,email');
        } else {
            $query->where('user_id', $user->id);
        }

        $notifications = $query->limit(50)->get();

        return response()->json(['success' => true, 'data' => $notifications]);
    }

    public function markAsRead(Request $request, $id)
    {
        $user = auth()->user();
        $notification = Notification::findOrFail($id);

        if ($user->role !== 'admin' && $notification->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $notification->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['success' => true, 'message' => 'Marked as read']);
    }

    public function markAllAsRead(Request $request)
    {
        $user = auth()->user();
        $query = Notification::query();

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        $query->where('is_read', false)->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['success' => true, 'message' => 'All marked as read']);
    }

    public function store(Request $request)
    {
        $user = auth()->user();

        $notification = Notification::create([
            'user_id' => $user->id,
            'title'   => $request->title   ?? 'Notification',
            'message' => $request->message ?? '',
            'type'    => $request->type    ?? 'info',
            'is_read' => false,
            'data'    => $request->data ? json_encode($request->data) : null,
        ]);

        return response()->json(['success' => true, 'data' => $notification], 201);
    }
}
