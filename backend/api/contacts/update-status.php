<?php
/** ADMIN. POST {id, status} (X-CSRF-Token) -> updated enquiry */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('POST');
require_admin();

$v = new Validator(read_json_body());
$id = $v->id();
$status = $v->oneOf('status', ENQUIRY_STATUSES, 'status');
$v->assertValid();

find_or_404('contact_requests', $id, 'Enquiry');
$stmt = db()->prepare('UPDATE contact_requests SET status = ? WHERE id = ?');
$stmt->execute([$status, $id]);

json_ok(map_contact(find_or_404('contact_requests', $id, 'Enquiry')));
