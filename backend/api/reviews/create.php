<?php
/** ADMIN. POST {customerName, customerTitle, reviewText, rating, profileImage, isPublished} -> created review */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';
require __DIR__ . '/../../lib/review_input.php';

require_method('POST');
require_admin();

[$v, $d] = validated_review(read_json_body());
$v->assertValid();

$stmt = db()->prepare(
    'INSERT INTO reviews (customer_name, customer_title, review_text, rating, profile_image, is_published)
     VALUES (:customer_name, :customer_title, :review_text, :rating, :profile_image, :is_published)'
);
$stmt->execute($d);

json_ok(map_review(find_or_404('reviews', (int) db()->lastInsertId(), 'Review')), 201);
