<?php
/**
 * GET            -> published videos in display order (public website)
 * GET ?scope=all -> every video (ADMIN only)
 */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('GET');

if (($_GET['scope'] ?? '') === 'all') {
    require_admin();
    $stmt = db()->query('SELECT * FROM youtube_videos ORDER BY display_order ASC, id ASC');
} else {
    $stmt = db()->query('SELECT * FROM youtube_videos WHERE is_published = 1 ORDER BY display_order ASC, id ASC LIMIT 50');
}

json_ok(['items' => array_map('map_video', $stmt->fetchAll())]);
