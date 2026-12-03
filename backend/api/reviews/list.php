<?php
/**
 * GET            -> published reviews (public website)
 * GET ?scope=all -> every review, including hidden ones (ADMIN only)
 */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('GET');

if (($_GET['scope'] ?? '') === 'all') {
    require_admin();
    $stmt = db()->query('SELECT * FROM reviews ORDER BY created_at DESC, id DESC');
} else {
    $stmt = db()->query('SELECT * FROM reviews WHERE is_published = 1 ORDER BY created_at DESC, id DESC LIMIT 50');
}

json_ok(['items' => array_map('map_review', $stmt->fetchAll())]);
