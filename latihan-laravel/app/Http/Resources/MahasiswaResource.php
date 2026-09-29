<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MahasiswaResource extends JsonResource
{
    public function toArray(Request $request): array
{
    $data = [
        'id' => $this->id,
        'nim' => $this->nim,
        'nama' => $this->nama,
        'email' => $this->email,
        'angkatan' => $this->angkatan,
        'ipk' => (float) $this->ipk,
        'aktif' => $this->aktif,
        'program_studi' => $this->whenLoaded('programStudi', function () {
            return [
                'id' => $this->programStudi->id,
                'kode' => $this->programStudi->kode,
                'nama' => $this->programStudi->nama,
            ];
        }),
        'dibuat_pada' => $this->created_at?->toIso8601String(),
    ];

    // Logika parameter ?fields=...
    if ($request->filled('fields')) {
        $fieldsDiminta = array_map('trim', explode(',', $request->query('fields')));
        return array_filter($data, function ($key) use ($fieldsDiminta) {
            return in_array($key, $fieldsDiminta, true);
        }, ARRAY_FILTER_USE_KEY);
    }

    return $data;
}

}
