<?php
/** ADMIN. GET [?status=new|contacted|closed] -> {items, counts} */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('GET');
require_admin();

$status = $_GET['status'] ?? '';
$pdo = db();

if ($status !== '') {
    if (!in_array($status, ENQUIRY_STATUSES, true)) {
        throw new HttpError(422, 'Unknown status filter.');
    }
    $stmt = $pdo->prepare('SELECT * FROM contact_requests WHERE status = ? ORDER BY created_at DESC, id DESC LIMIT 500');
    $stmt->execute([$status]);
} else {
    $stmt = $pdo->query('SELECT * FROM contact_requests ORDER BY created_at DESC, id DESC LIMIT 500');
}
$items = array_map('map_contact', $stmt->fetchAll());

$counts = ['total' => 0, 'new' => 0, 'contacted' => 0, 'closed' => 0];
foreach ($pdo->query('SELECT status, COUNT(*) AS n FROM contact_requests GROUP BY status') as $row) {
    $counts[$row['status']] = (int) $row['n'];
    $counts['total'] += (int) $row['n'];
}

json_ok(['items' => $items, 'counts' => $counts]);
