<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Stadium;
use Illuminate\Http\Request;

class StadiumController extends Controller
{
    public function index()
    {
        $stadiums = Stadium::withCount('events', 'seats')->get();

        return response()->json([
            'success' => true,
            'data' => $stadiums
        ]);
    }

    public function show($id)
    {
        $stadium = Stadium::with(['events' => function ($query) {
            $query->where('status', 'upcoming')->orderBy('event_date', 'asc');
        }])->withCount('seats')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $stadium
        ]);
    }
}
