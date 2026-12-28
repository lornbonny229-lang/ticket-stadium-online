<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ExtraQrCodeController extends Controller
{
    private function ensureTable()
    {
        if (!Schema::hasTable('extra_qr_codes')) {
            // Schema builder, so it works on MySQL as well as SQLite.
            Schema::create('extra_qr_codes', function (Blueprint $table) {
                $table->id();
                $table->string('bank_name');
                $table->string('account_name');
                $table->string('account_number')->nullable();
                $table->string('image_url', 500)->nullable();
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });
        }
    }

    public function index()
    {
        $this->ensureTable();
        $qrs = DB::table('extra_qr_codes')->orderBy('created_at', 'desc')->get();
        return response()->json(['success' => true, 'data' => $qrs]);
    }

    public function store(Request $request)
    {
        $this->ensureTable();

        $request->validate([
            'bank_name'    => 'required|string|max:255',
            'account_name' => 'required|string|max:255',
            'account_number' => 'nullable|string|max:255',
            'qr_image'     => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:2048',
        ]);

        $imageUrl = null;

        if ($request->hasFile('qr_image')) {
            $dir = public_path('uploads/qr-codes');
            if (!file_exists($dir)) mkdir($dir, 0775, true);
            $file     = $request->file('qr_image');
            $filename = time() . '_' . $file->getClientOriginalName();
            $file->move($dir, $filename);
            $imageUrl = '/uploads/qr-codes/' . $filename;
        }

        $id = DB::table('extra_qr_codes')->insertGetId([
            'bank_name'      => $request->bank_name,
            'account_name'   => $request->account_name,
            'account_number' => $request->account_number,
            'image_url'      => $imageUrl,
            'is_active'      => 1,
            'created_at'     => now(),
            'updated_at'     => now(),
        ]);

        $qr = DB::table('extra_qr_codes')->where('id', $id)->first();

        return response()->json(['success' => true, 'data' => $qr], 201);
    }

    public function update(Request $request, $id)
    {
        $this->ensureTable();
        $qr = DB::table('extra_qr_codes')->where('id', $id)->first();
        if (!$qr) return response()->json(['success' => false, 'message' => 'Not found'], 404);

        $imageUrl = $qr->image_url;

        // Handle new image upload
        if ($request->hasFile('qr_image')) {
            // Delete old image
            if ($imageUrl && file_exists(public_path($imageUrl))) {
                unlink(public_path($imageUrl));
            }
            $file     = $request->file('qr_image');
            $fileName = time() . '_' . $file->getClientOriginalName();
            $file->move(public_path('uploads/qr_codes'), $fileName);
            $imageUrl = '/uploads/qr_codes/' . $fileName;
        }

        DB::table('extra_qr_codes')->where('id', $id)->update([
            'bank_name'      => $request->bank_name      ?? $qr->bank_name,
            'account_name'   => $request->account_name   ?? $qr->account_name,
            'account_number' => $request->account_number ?? $qr->account_number,
            'image_url'      => $imageUrl,
            'updated_at'     => now(),
        ]);

        $updated = DB::table('extra_qr_codes')->where('id', $id)->first();
        return response()->json(['success' => true, 'data' => $updated]);
    }

    public function toggle($id)
    {
        $this->ensureTable();
        $qr = DB::table('extra_qr_codes')->where('id', $id)->first();
        if (!$qr) return response()->json(['success' => false, 'message' => 'Not found'], 404);
        DB::table('extra_qr_codes')->where('id', $id)->update([
            'is_active'  => $qr->is_active ? 0 : 1,
            'updated_at' => now(),
        ]);
        return response()->json(['success' => true]);
    }

    public function destroy($id)
    {
        $this->ensureTable();
        $qr = DB::table('extra_qr_codes')->where('id', $id)->first();
        if ($qr && $qr->image_url && file_exists(public_path($qr->image_url))) {
            unlink(public_path($qr->image_url));
        }
        DB::table('extra_qr_codes')->where('id', $id)->delete();
        return response()->json(['success' => true]);
    }

    // Public endpoint — for Payment page to show available QR codes
    public function publicIndex()
    {
        $this->ensureTable();
        $qrs = DB::table('extra_qr_codes')->where('is_active', 1)->orderBy('created_at')->get();
        return response()->json(['success' => true, 'data' => $qrs]);
    }
}
