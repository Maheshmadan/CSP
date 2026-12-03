<?php
/** POST (X-CSRF-Token) -> {loggedOut: true} */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('POST');

if (has_session_cookie()) {
    start_admin_session();
    if (!empty($_SESSION['admin_id'])) {
        require_csrf();
    }
    end_admin_session();
}

json_ok(['loggedOut' => true]);
