<?php

namespace Tests\Support;

use Illuminate\Foundation\Application;

final class TestDatabaseSafety
{
    /** Fail before RefreshDatabase can migrate anything, including direct artisan test runs. */
    public static function check(Application $app): void
    {
        $expectedSocket = dirname($app->basePath()).'/.local/mysql/mysql.sock';
        if ($app->configurationIsCached() || !$app->environment('testing')
            || $app['config']->get('database.default') !== 'mysql') {
            throw new \RuntimeException('Tests refused: use uncached testing configuration and local MySQL.');
        }

        $raw = $app['config']->get('database.connections.mysql', []);
        // Reject alternate URL/read/write targets before Laravel builds a connection.
        if (!empty($raw['url']) || isset($raw['read']) || isset($raw['write'])) {
            throw new \RuntimeException('Tests refused: database URLs and read/write targets are not allowed.');
        }

        // getConfig() includes URL parsing but does not open a database connection.
        $connection = $app['db']->connection();
        $config = $connection->getConfig();
        if (($config['driver'] ?? null) !== 'mysql'
            || ($config['database'] ?? null) !== 'lumera_test'
            || ($config['username'] ?? null) !== 'lumera'
            || ($config['unix_socket'] ?? null) !== $expectedSocket
            || !empty($config['url']) || isset($config['read']) || isset($config['write'])) {
            throw new \RuntimeException('Tests refused: only lumera_test on the local development socket is allowed.');
        }

        // A read-only probe verifies the actual selected database before destructive tests.
        if (($connection->selectOne('SELECT DATABASE() AS test_database')->test_database ?? null) !== 'lumera_test') {
            throw new \RuntimeException('Tests refused: connected database is not lumera_test.');
        }
    }
}
