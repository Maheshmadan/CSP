<?php
/**
 * TEMPLATE ONLY. Copy to a private location (see database.php) and fill in.
 * Never commit the real file, and never place it in a web-accessible folder
 * unless that folder is blocked (backend/config/ is blocked by .htaccess).
 */
return [
    'db' => [
        'host' => 'localhost',          // Hostinger: usually "localhost"
        'port' => 3306,
        'name' => 'u000000000_csp',     // database name from hPanel
        'user' => 'u000000000_csp',     // database user from hPanel
        'pass' => 'CHANGE_ME',          // database password from hPanel
        'charset' => 'utf8mb4',
    ],

    'app' => [
        // Frontend origins allowed to call the API from a DIFFERENT origin.
        // Leave empty when the website and /backend/api share one domain (recommended).
        // Example: ['https://www.example.com']
        'allowed_origins' => [],

        'session_name' => 'csp_admin',
        'session_idle_minutes' => 120,      // admin is logged out after this much inactivity
        'session_max_hours' => 12,          // ...and always after this long
        'cookie_secure' => true,            // must be true in production (HTTPS)
        'cookie_samesite' => 'Lax',         // use 'None' only for a cross-origin frontend (requires HTTPS)
    ],

    // Optional e-mail notification for each new enquiry (uses PHP mail()).
    'mail' => [
        'notify_to' => '',                  // e.g. 'hello@yourdomain.com'; empty = no e-mail
        'from' => 'no-reply@yourdomain.com',// must be an address on your Hostinger domain
    ],
];
