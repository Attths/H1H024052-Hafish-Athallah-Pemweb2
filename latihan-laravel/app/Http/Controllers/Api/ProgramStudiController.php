<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MahasiswaResource;
use App\Models\ProgramStudi;
use Illuminate\Http\Request;

class ProgramStudiController extends Controller
{
    public function mahasiswa(Request $request, $id)
    {
        // Cari program studi, jika tidak ada otomatis return 404
        $programStudi = ProgramStudi::findOrFail($id);

        $perHalaman = min($request->integer('per_halaman', 10), 100);

        // Ambil mahasiswa dari relasi program studi
        $mahasiswaPaginator = $programStudi->mahasiswa()->paginate($perHalaman);

        return MahasiswaResource::collection($mahasiswaPaginator);
    }
}
