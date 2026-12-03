<?php
/** ADMIN. POST {id, customerName, customerTitle, reviewText, rating, profileImage, isPublished} -> updated review */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/review_input.php';

require_method('POST');
require_admin();

$body = read_json_body();
[$v, $d] = validated_review($body);
$id = $v->id();
$v->assertValid();

find_or_404('reviews', $id, 'Review');
$stmt = db()->prepare(
    'UPDATE reviews SET customer_name = :customer_name, customer_title = :customer_title, review_text = :review_text,
            rating = :rating, profile_image = :profile_image, is_published = :is_published
     WHERE id = :id'
);
$stmt->execute($d + ['id' => $id]);

json_ok(map_review(find_or_404('reviews', $id, 'Review')));
