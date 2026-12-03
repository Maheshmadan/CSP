<?php
/** Shared validation for videos/create.php and videos/update.php. */
declare(strict_types=1);

/** @return array{0:Validator,1:array<string,mixed>} */
function validated_video(array $body): array
{
    $v = new Validator($body);
    $data = [
        'title' => $v->string('title', 2, 150, 'Title'),
        'description' => $v->string('description', 0, 1000, 'Description', false),
        'youtube_url' => $v->mediaUrl('youtubeUrl'),
        'category' => $v->videoCategory('category'),
        'display_order' => $v->int('displayOrder', 0, 9999, 'Display order'),
        'is_published' => $v->bool('isPublished') ? 1 : 0,
    ];
    $data['description'] = $data['description'] === '' ? null : $data['description'];
    return [$v, $data];
}
