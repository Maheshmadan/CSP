<?php
/** ADMIN. POST {id, title, description, youtubeUrl, displayOrder, isPublished} -> updated video */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/video_input.php';

require_method('POST');
require_admin();

[$v, $d] = validated_video(read_json_body());
$id = $v->id();
$v->assertValid();

find_or_404('youtube_videos', $id, 'Video');
$stmt = db()->prepare(
    'UPDATE youtube_videos SET title = :title, description = :description, youtube_url = :youtube_url,
            category = :category, display_order = :display_order, is_published = :is_published
     WHERE id = :id'
);
$stmt->execute($d + ['id' => $id]);

json_ok(map_video(find_or_404('youtube_videos', $id, 'Video')));
