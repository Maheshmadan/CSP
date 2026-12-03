<?php
/** GET -> {authenticated, user, csrfToken}. Used by the dashboard on load. */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('GET');

$admin = null;
if (has_session_cookie()) {
    start_admin_session();
    $admin = current_admin();
}

json_ok([
    'authenticated' => $admin !== null,
    'user' => $admin,
    'csrfToken' => $admin !== null ? csrf_token() : null,
]);
