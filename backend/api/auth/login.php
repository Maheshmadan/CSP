<?php
/** POST {email, password} -> {authenticated, user, csrfToken} */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('POST');
$body = read_json_body(8192);
rate_limit('login', 10, 900, 'Too many login attempts. Please wait 15 minutes and try again.');

$email = strtolower(trim((string) ($body['email'] ?? '')));
$password = $body['password'] ?? '';
if ($email === '' || !is_string($password) || $password === '') {
    throw new HttpError(422, 'Please enter your email and password.');
}
if (strlen($password) > 1024 || strlen($email) > 190) {
    throw new HttpError(401, 'Incorrect email or password.');
}

$stmt = db()->prepare('SELECT id, name, email, password_hash FROM admin_users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    // Spend comparable time when the account does not exist (limits user enumeration by timing).
    password_hash($password, PASSWORD_DEFAULT);
    throw new HttpError(401, 'Incorrect email or password.');
}
if (!password_verify($password, $user['password_hash'])) {
    throw new HttpError(401, 'Incorrect email or password.');
}

if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
    $update = db()->prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?');
    $update->execute([password_hash($password, PASSWORD_DEFAULT), $user['id']]);
}

start_admin_session();
session_regenerate_id(true); // prevent session fixation
$_SESSION = [
    'admin_id' => (int) $user['id'],
    'logged_in_at' => time(),
    'last_seen' => time(),
];

json_ok([
    'authenticated' => true,
    'user' => ['id' => (int) $user['id'], 'name' => $user['name'], 'email' => $user['email']],
    'csrfToken' => csrf_token(),
]);
