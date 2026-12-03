<?php
/** ADMIN. POST {id} (X-CSRF-Token) -> {deleted: id} */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('POST');
require_admin();

$v = new Validator(read_json_body());
$id = $v->id();
$v->assertValid();

$stmt = db()->prepare('DELETE FROM youtube_videos WHERE id = ?');
$stmt->execute([$id]);
if ($stmt->rowCount() === 0) {
    throw new HttpError(404, 'Video not found. It may already have been deleted.');
}

json_ok(['deleted' => $id]);
