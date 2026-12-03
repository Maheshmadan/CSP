<?php
/** Shared validation for reviews/create.php and reviews/update.php. */
declare(strict_types=1);

/** @return array{0:Validator,1:array<string,mixed>} */
function validated_review(array $body): array
{
    $v = new Validator($body);
    $data = [
        'customer_name' => $v->string('customerName', 2, 120, 'Customer name'),
        'customer_title' => $v->string('customerTitle', 0, 150, 'Role / company', false),
        'review_text' => $v->string('reviewText', 10, 2000, 'Review'),
        'rating' => $v->int('rating', 1, 5, 'Rating'),
        'profile_image' => $v->httpsUrl('profileImage', 'Profile image URL'),
        'is_published' => $v->bool('isPublished') ? 1 : 0,
    ];
    $data['customer_title'] = $data['customer_title'] === '' ? null : $data['customer_title'];
    $data['profile_image'] = $data['profile_image'] === '' ? null : $data['profile_image'];
    return [$v, $data];
}
