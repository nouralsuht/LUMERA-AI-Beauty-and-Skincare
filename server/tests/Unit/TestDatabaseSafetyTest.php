<?php

namespace Tests\Unit;

use Tests\Support\TestDatabaseSafety;
use Tests\TestCase;

class TestDatabaseSafetyTest extends TestCase
{
    public function test_unsafe_connections_are_rejected_before_database_access(): void
    {
        $original = config('database.connections.mysql');
        foreach ([
            ['database' => 'lumera'],
            ['database' => 'hosted_application'],
            ['unix_socket' => '/tmp/other-mysql.sock'],
            ['username' => 'root'],
            ['url' => 'mysql://invalid:invalid@example.invalid/hosted_application'],
            ['read' => ['host' => 'example.invalid']],
            ['write' => ['host' => 'example.invalid']],
        ] as $patch) {
            config(['database.connections.mysql' => array_replace($original, $patch)]);
            $this->app['db']->purge('mysql');
            try {
                TestDatabaseSafety::check($this->app);
                $this->fail('Unsafe test database configuration was accepted.');
            } catch (\RuntimeException $error) {
                $this->assertStringStartsWith('Tests refused:', $error->getMessage());
            } finally {
                config(['database.connections.mysql' => $original]);
                $this->app['db']->purge('mysql');
            }
        }
    }
}
