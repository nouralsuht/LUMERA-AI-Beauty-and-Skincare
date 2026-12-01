<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class BeautyStore
{
    public function row(object $row): array
    {
        $data = json_decode($row->data, true, 512, JSON_THROW_ON_ERROR);
        return [...$data, 'id' => (int) $row->id, 'createdAt' => \Carbon\Carbon::parse($row->created_at, 'UTC')->toISOString()];
    }

    public function latest(string $table, ?string $user): ?array
    {
        $row = $user ? DB::table($table)->where('user_id', $user)->orderByDesc('id')->first() : null;
        return $row ? $this->row($row) : null;
    }

    public function list(string $table, ?string $user, int $limit): array
    {
        return $user ? DB::table($table)->where('user_id', $user)->orderByDesc('id')->limit($limit)->get()->map(fn ($r) => $this->row($r))->all() : [];
    }

    public function data(string $table, ?string $user): ?array
    {
        $row = $user ? DB::table($table)->where('user_id', $user)->first() : null;
        return $row ? json_decode($row->data, true, 512, JSON_THROW_ON_ERROR) : null;
    }

    public function insert(string $table, string $user, array $data): array
    {
        $id = DB::table($table)->insertGetId(['user_id' => $user, 'data' => json_encode($data, JSON_THROW_ON_ERROR), 'created_at' => now()]);
        return $this->row(DB::table($table)->where('id', $id)->first());
    }

    public function forgetRoutine(string $user): void
    {
        DB::table('beauty_routines')->where('user_id', $user)->delete();
    }
}
