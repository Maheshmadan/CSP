<?php
/**
 * Creates an admin user, or resets the password of an existing one.
 * COMMAND LINE ONLY (blocked on the web by .htaccess and by the check below).
 *
 *   php backend/scripts/create-admin.php admin@yourdomain.com "Your Name"
 *
 * The password is typed at a hidden prompt and stored only as a password_hash().
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../config/database.php';

[$script, $email, $name] = array_pad($argv, 3, null);
$email = strtolower(trim((string) $email));
$name = trim((string) ($name ?? ''));

if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    fwrite(STDERR, "Usage: php {$script} admin@yourdomain.com \"Your Name\"\n");
    exit(1);
}
if ($name === '') {
    $name = 'Administrator';
}

// Decide once, before anything is read: checking STDIN after a read can discard buffered input.
$GLOBALS['stdinIsTty'] = stream_isatty(STDIN);

function prompt_hidden(string $label): string
{
    fwrite(STDOUT, $label);
    $isTty = $GLOBALS['stdinIsTty'];
    if ($isTty && DIRECTORY_SEPARATOR === '/') {
        shell_exec('stty -echo');
    }
    $value = rtrim((string) fgets(STDIN), "\r\n");
    if ($isTty && DIRECTORY_SEPARATOR === '/') {
        shell_exec('stty echo');
    }
    fwrite(STDOUT, "\n");
    return $value;
}

$password = prompt_hidden('New password (min 12 characters): ');
if (strlen($password) < 12) {
    fwrite(STDERR, "Password must be at least 12 characters.\n");
    exit(1);
}
if (prompt_hidden('Repeat password: ') !== $password) {
    fwrite(STDERR, "Passwords do not match.\n");
    exit(1);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = db()->prepare(
    'INSERT INTO admin_users (name, email, password_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash)'
);
$stmt->execute([$name, $email, $hash]);

fwrite(STDOUT, "Admin account ready for {$email}.\n");
