<?php
/**
 * Loads private configuration and opens the PDO connection.
 *
 * Credentials are NOT stored in this file. They are read from a PHP file that
 * returns an array (see config.example.php), searched in this order:
 *
 *   1. the path in the CSP_CONFIG_FILE environment variable
 *   2. <three levels up>/csp-config.php
 *        e.g. backend at  /home/u123/domains/example.com/public_html/backend
 *        config at        /home/u123/domains/example.com/csp-config.php  (outside public_html)
 *   3. backend/config/config.local.php  (local development; web access blocked by .htaccess)
 */
declare(strict_types=1);

function app_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $candidates = array_filter([
        getenv('CSP_CONFIG_FILE') ?: null,
        dirname(__DIR__, 3) . '/csp-config.php',
        __DIR__ . '/config.local.php',
    ]);

    foreach ($candidates as $path) {
        if (is_file($path) && is_readable($path)) {
            $loaded = require $path;
            if (!is_array($loaded)) {
                throw new RuntimeException('Config file must return an array: ' . $path);
            }
            $config = $loaded;
            return $config;
        }
    }

    throw new RuntimeException('No configuration file found. See backend/README.md (Configuration).');
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $c = app_config()['db'] ?? [];
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $c['host'] ?? 'localhost',
        (int) ($c['port'] ?? 3306),
        $c['name'] ?? '',
        $c['charset'] ?? 'utf8mb4'
    );

    $pdo = new PDO($dsn, (string) ($c['user'] ?? ''), (string) ($c['pass'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_STRINGIFY_FETCHES => false,
    ]);
    // All timestamps are stored and returned in UTC.
    $pdo->exec("SET time_zone = '+00:00'");

    return $pdo;
}
