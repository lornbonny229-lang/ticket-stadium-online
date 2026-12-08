<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    private function ensureTable()
    {
        if (!Schema::hasTable('contact_messages')) {
            DB::statement("CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                subject VARCHAR(255),
                message TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at DATETIME,
                updated_at DATETIME
            )");
        }
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'    => 'required|string|max:255',
            'email'   => 'required|email|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors'  => $validator->errors()
            ], 422);
        }

        try {
            $this->ensureTable();

            DB::table('contact_messages')->insert([
                'name'       => $request->name,
                'email'      => $request->email,
                'subject'    => $request->subject ?? 'General',
                'message'    => $request->message,
                'is_read'    => 0,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Message received! We will reply within 24 hours.'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to save message: ' . $e->getMessage()
            ], 500);
        }
    }

    public function index()
    {
        try {
            $this->ensureTable();

            $messages = DB::table('contact_messages')
                ->orderBy('created_at', 'desc')
                ->get();

            $unread = DB::table('contact_messages')
                ->where('is_read', 0)
                ->count();

            return response()->json([
                'success' => true,
                'data'    => ['messages' => $messages, 'unread' => $unread]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => true,
                'data'    => ['messages' => [], 'unread' => 0]
            ]);
        }
    }

    public function markRead($id)
    {
        try {
            $this->ensureTable();
            DB::table('contact_messages')
                ->where('id', $id)
                ->update(['is_read' => 1, 'updated_at' => now()]);
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }

    public function destroy($id)
    {
        try {
            $this->ensureTable();
            DB::table('contact_messages')->where('id', $id)->delete();
            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
}
