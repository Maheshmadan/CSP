<?php
/** ADMIN. POST {title, description, youtubeUrl, displayOrder, isPublished} -> created video */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/video_input.php';

require_method('POST');
require_admin();

[$v, $d] = validated_video(read_json_body());
$v->assertValid();

$stmt = db()->prepare(
    'INSERT INTO youtube_videos (title, description, youtube_url, category, display_order, is_published)
     VALUES (:title, :description, :youtube_url, :category, :display_order, :is_published)'
);
$stmt->execute($d);

json_ok(map_video(find_or_404('youtube_videos', (int) db()->lastInsertId(), 'Video')), 201);
