<?php
/**
 * PUBLIC. POST {fullName, email, phone, serviceInterest, message, website, elapsedMs}
 * Saves an enquiry. Spam protection: honeypot field, minimum fill time, rate limit per IP.
 */
declare(strict_types=1);
require __DIR__ . '/../../lib/bootstrap.php';

require_method('POST');
$body = read_json_body(16384);

// Honeypot: real visitors never see this field. Pretend success, store nothing.
if (is_string($body['website'] ?? null) && trim($body['website']) !== '') {
    json_ok(['received' => true], 201);
}

// A human needs more than ~2 seconds to fill in five fields.
$elapsed = $body['elapsedMs'] ?? null;
if (is_numeric($elapsed) && (int) $elapsed < 2000) {
    throw new HttpError(422, 'That was very fast! Please check your details and press Send again.');
}

rate_limit('contact', 5, 3600, 'Too many enquiries from your connection. Please try again later, or email us directly.');

$v = new Validator($body);
$fullName = $v->string('fullName', 2, 120, 'Full name');
$email = $v->email('email');
$phone = $v->phone('phone');
$service = $v->oneOf('serviceInterest', SERVICE_OPTIONS, 'service');
$message = $v->string('message', 10, 5000, 'Message');
$v->assertValid();

$stmt = db()->prepare(
    'INSERT INTO contact_requests (full_name, email, phone, service_interest, message, status)
     VALUES (?, ?, ?, ?, ?, \'new\')'
);
$stmt->execute([$fullName, $email, $phone, $service, $message]);
$id = (int) db()->lastInsertId();

// Optional notification e-mail. Failure here must not lose the saved enquiry.
$mail = app_config()['mail'] ?? [];
if (!empty($mail['notify_to']) && !empty($mail['from'])) {
    try {
        $clean = static fn (string $s): string => str_replace(["\r", "\n"], ' ', $s);
        $subject = $clean("New enquiry #$id: $service from $fullName");
        $text = "Name: $fullName\nEmail: $email\nPhone: $phone\nService: $service\n\n$message\n";
        $headers = [
            'From' => $clean((string) $mail['from']),
            'Reply-To' => $email, // already validated by FILTER_VALIDATE_EMAIL (no line breaks)
            'Content-Type' => 'text/plain; charset=UTF-8',
        ];
        mail((string) $mail['notify_to'], '=?UTF-8?B?' . base64_encode($subject) . '?=', $text, $headers);
    } catch (Throwable $e) {
        error_log('[csp-api] notification mail failed: ' . $e->getMessage());
    }
}

json_ok(['received' => true, 'id' => $id], 201);
