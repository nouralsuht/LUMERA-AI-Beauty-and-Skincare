<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use PDO;

class ImportLegacyBeauty extends Command
{
    protected $signature = 'beauty:import-postgres';
    protected $description = 'One-time, read-only PostgreSQL to development MySQL import with per-record verification';

    public function handle(): int
    {
        if (!app()->environment('local')) { $this->error('This import is development-only.'); return 1; }
        if (DB::table('legacy_imports')->where('source', 'postgres-beauty')->exists()) {
            $this->info('The development import was already completed; nothing was overwritten.');
            return 0;
        }
        $tables = ['beauty_profiles', 'beauty_products', 'skin_analyses', 'beauty_routines', 'beauty_reminders', 'makeup_looks', 'beauty_usage'];
        foreach ($tables as $table) {
            if (DB::table($table)->exists()) { $this->error('Import refused: target tables must be empty.'); return 1; }
        }
        $url = parse_url(getenv('DATABASE_URL') ?: '');
        if (!$url || !isset($url['host'], $url['user'], $url['path'])) { $this->error('The source database is not configured.'); return 1; }
        try {
            parse_str($url['query'] ?? '', $options);
            $ssl = in_array($options['sslmode'] ?? '', ['require', 'verify-ca', 'verify-full', 'prefer', 'disable']) ? $options['sslmode'] : 'prefer';
            $source = new PDO('pgsql:host='.$url['host'].';port='.($url['port'] ?? 5432).';dbname='.ltrim($url['path'], '/').';sslmode='.$ssl,
                rawurldecode($url['user']), rawurldecode($url['pass'] ?? ''), [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
            $source->beginTransaction();
            $source->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
            $counts = DB::transaction(function () use ($source, $tables) {
                $counts = [];
                foreach ($tables as $table) {
                    $counts[$table] = 0;
                    $query = $source->query('SELECT * FROM '.$table);
                    while ($row = $query->fetch(PDO::FETCH_ASSOC)) {
                        foreach (['created_at', 'updated_at'] as $date) {
                            if (isset($row[$date])) $row[$date] = \Carbon\Carbon::parse($row[$date])->utc()->format('Y-m-d H:i:s.v');
                        }
                        if (isset($row['id'])) $row['id'] = (int) $row['id'];
                        if (isset($row['used'])) $row['used'] = (int) $row['used'];
                        DB::table($table)->insert($row);
                        $where = isset($row['id']) ? ['id' => $row['id']] : ['user_id' => $row['user_id']];
                        if ($table === 'beauty_usage') $where['period'] = $row['period'];
                        $copy = (array) DB::table($table)->where($where)->first();
                        foreach ($row as $key => $value) {
                            $actual = $copy[$key];
                            $equal = $key === 'data' ? json_decode($actual, true) == json_decode($value, true) : (string) $actual === (string) $value;
                            if (!$equal) throw new \RuntimeException('Imported record verification failed');
                        }
                        $counts[$table]++;
                    }
                    if (DB::table($table)->count() !== $counts[$table]) throw new \RuntimeException('Imported count verification failed');
                }
                DB::table('legacy_imports')->insert(['source' => 'postgres-beauty', 'counts' => json_encode($counts), 'completed_at' => now()]);
                return $counts;
            });
            $source->commit();
            foreach ($counts as $table => $count) $this->line($table.': '.$count.' verified');
            $this->info('Import finished. PostgreSQL was not modified.');
            return 0;
        } catch (\Throwable) {
            if (isset($source) && $source->inTransaction()) $source->rollBack();
            $this->error('Import failed safely. No source data was changed; target transaction was rolled back.');
            return 1;
        }
    }
}
