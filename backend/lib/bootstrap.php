<?php
/**
 * Shared bootstrap for every API endpoint: error handling, JSON I/O, CORS,
 * admin sessions, CSRF, rate limiting, validation and row mappers.
 * Requires PHP 8.1+ with pdo_mysql and mbstring (both enabled on Hostinger by default).
 */
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

require_once __DIR__ . '/../config/database.php';

/** Keep in sync with src/config/site.ts (serviceInterestOptions). */
const SERVICE_OPTIONS = ['Documentaries', 'Viral Reels', 'Advertising', 'Podcasts', '3D Projects', 'General enquiry'];
const ENQUIRY_STATUSES = ['new', 'contacted', 'closed'];

final class HttpError extends RuntimeException
{
    /** @param array<string,string> $fields */
    public function __construct(public int $status, string $message, public array $fields = [])
    {
        parent::__construct($message);
    }
}

// ---------------------------------------------------------------- responses

function send_json(array $payload, int $status): never
{
    if (!headers_sent()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        // Never cache API answers: admin changes must show on the website immediately.
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function json_ok(mixed $data = null, int $status = 200): never
{
    send_json(['success' => true, 'data' => $data], $status);
}

/** @param array<string,string> $fields */
function json_fail(int $status, string $message, array $fields = []): never
{
    $error = ['message' => $message];
    if ($fields) {
        $error['fields'] = $fields;
    }
    send_json(['success' => false, 'error' => $error], $status);
}

set_exception_handler(function (Throwable $e): void {
    if ($e instanceof HttpError) {
        json_fail($e->status, $e->getMessage(), $e->fields);
    }
    // Log details privately; never send them to the client.
    error_log('[csp-api] ' . get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    json_fail(500, 'The server could not complete your request. Please try again later.');
});

set_error_handler(function (int $severity, string $message, string $file, int $line): bool {
    if (!(error_reporting() & $severity)) {
        return false;
    }
    throw new ErrorException($message, 0, $severity, $file, $line);
});

// ---------------------------------------------------------------- request

function request_method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

/**
 * CORS: only origins listed in config app.allowed_origins may call the API
 * cross-origin. Same-origin requests need no CORS headers.
 */
function handle_cors(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '') {
        return;
    }
    $allowed = app_config()['app']['allowed_origins'] ?? [];
    $originHost = (string) parse_url($origin, PHP_URL_HOST);
    $originPort = parse_url($origin, PHP_URL_PORT);
    $originAuthority = $originPort ? $originHost . ':' . $originPort : $originHost;
    $sameOrigin = strcasecmp($originAuthority, (string) ($_SERVER['HTTP_HOST'] ?? '')) === 0;

    if (in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Max-Age: 600');
        header('Vary: Origin');
    } elseif (!$sameOrigin && request_method() !== 'GET') {
        // Refuse state-changing requests from unknown sites.
        throw new HttpError(403, 'Requests from this origin are not allowed.');
    }

    if (request_method() === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function require_method(string $method): void
{
    handle_cors();
    if (request_method() !== $method) {
        header('Allow: ' . $method);
        throw new HttpError(405, 'Method not allowed.');
    }
}

/** @return array<string,mixed> */
function read_json_body(int $maxBytes = 65536): array
{
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($type, 'application/json') !== 0) {
        throw new HttpError(415, 'Send the request as JSON.');
    }
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || strlen($raw) > $maxBytes) {
        throw new HttpError(413, 'The request is too large.');
    }
    try {
        $data = json_decode($raw === '' ? '{}' : $raw, true, 16, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        throw new HttpError(400, 'The request body is not valid JSON.');
    }
    if (!is_array($data)) {
        throw new HttpError(400, 'The request body must be a JSON object.');
    }
    return $data;
}

function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

// ---------------------------------------------------------------- sessions & auth

function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $app = app_config()['app'] ?? [];
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    session_name($app['session_name'] ?? 'csp_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => (bool) ($app['cookie_secure'] ?? true),
        'httponly' => true,
        'samesite' => $app['cookie_samesite'] ?? 'Lax',
    ]);
    session_start();

    $now = time();
    $idle = 60 * (int) ($app['session_idle_minutes'] ?? 120);
    $max = 3600 * (int) ($app['session_max_hours'] ?? 12);
    if (isset($_SESSION['admin_id'])) {
        $expired = ($now - (int) ($_SESSION['last_seen'] ?? 0)) > $idle
            || ($now - (int) ($_SESSION['logged_in_at'] ?? 0)) > $max;
        if ($expired) {
            $_SESSION = [];
            session_regenerate_id(true);
        } else {
            $_SESSION['last_seen'] = $now;
        }
    }
}

function has_session_cookie(): bool
{
    $name = app_config()['app']['session_name'] ?? 'csp_admin';
    return isset($_COOKIE[$name]);
}

function end_admin_session(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $p['path'],
            'secure' => $p['secure'],
            'httponly' => true,
            'samesite' => $p['samesite'] ?: 'Lax',
        ]);
        session_destroy();
    }
}

/** @return array{id:int,name:string,email:string}|null */
function current_admin(): ?array
{
    if (empty($_SESSION['admin_id'])) {
        return null;
    }
    // Re-check the account still exists, so a deleted admin loses access immediately.
    $stmt = db()->prepare('SELECT id, name, email FROM admin_users WHERE id = ?');
    $stmt->execute([(int) $_SESSION['admin_id']]);
    $row = $stmt->fetch();
    if (!$row) {
        end_admin_session();
        return null;
    }
    return ['id' => (int) $row['id'], 'name' => $row['name'], 'email' => $row['email']];
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function require_csrf(): void
{
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || !is_string($sent) || !hash_equals($expected, $sent)) {
        throw new HttpError(403, 'Your session token is invalid. Please reload the page and log in again.');
    }
}

/**
 * Guards every admin endpoint. State-changing requests also need the CSRF token.
 * @return array{id:int,name:string,email:string}
 */
function require_admin(): array
{
    if (!has_session_cookie()) {
        throw new HttpError(401, 'Please log in to continue.');
    }
    start_admin_session();
    $admin = current_admin();
    if (!$admin) {
        throw new HttpError(401, 'Your session has expired. Please log in again.');
    }
    if (request_method() !== 'GET') {
        require_csrf();
    }
    return $admin;
}

// ---------------------------------------------------------------- rate limiting

/**
 * Fixed-window limiter keyed by a hash of the client IP (no raw IPs stored).
 * Throws 429 once $max requests happened within $windowSeconds.
 */
function rate_limit(string $bucket, int $max, int $windowSeconds, string $message): void
{
    $key = hash('sha256', $bucket . '|' . client_ip());
    $pdo = db();
    $stmt = $pdo->prepare(
        'INSERT INTO rate_limits (bucket, key_hash, attempts, window_start) VALUES (:bucket, :key_hash, 1, UTC_TIMESTAMP())
         ON DUPLICATE KEY UPDATE
           attempts = IF(window_start < UTC_TIMESTAMP() - INTERVAL :w1 SECOND, 1, attempts + 1),
           window_start = IF(window_start < UTC_TIMESTAMP() - INTERVAL :w2 SECOND, UTC_TIMESTAMP(), window_start)'
    );
    $stmt->execute(['bucket' => $bucket, 'key_hash' => $key, 'w1' => $windowSeconds, 'w2' => $windowSeconds]);

    $stmt = $pdo->prepare('SELECT attempts FROM rate_limits WHERE bucket = ? AND key_hash = ?');
    $stmt->execute([$bucket, $key]);
    $attempts = (int) $stmt->fetchColumn();

    if (random_int(1, 100) === 1) {
        $pdo->exec('DELETE FROM rate_limits WHERE window_start < UTC_TIMESTAMP() - INTERVAL 1 DAY');
    }
    if ($attempts > $max) {
        header('Retry-After: ' . $windowSeconds);
        throw new HttpError(429, $message);
    }
}

// ---------------------------------------------------------------- validation

final class Validator
{
    /** @var array<string,string> */
    public array $errors = [];

    /** @param array<string,mixed> $body */
    public function __construct(private array $body)
    {
    }

    public function string(string $key, int $min, int $max, string $label, bool $required = true): string
    {
        $value = $this->body[$key] ?? '';
        if (!is_string($value)) {
            $this->errors[$key] = "$label must be text.";
            return '';
        }
        $value = trim($value);
        $length = mb_strlen($value);
        if ($value === '' && !$required) {
            return '';
        }
        if ($value === '') {
            $this->errors[$key] = "$label is required.";
        } elseif ($length < $min || $length > $max) {
            $this->errors[$key] = "$label must be $min to $max characters.";
        }
        return $value;
    }

    public function email(string $key): string
    {
        $value = $this->string($key, 3, 190, 'Email address');
        if (!isset($this->errors[$key]) && filter_var($value, FILTER_VALIDATE_EMAIL) === false) {
            $this->errors[$key] = 'Please enter a valid email address.';
        }
        return strtolower($value);
    }

    public function phone(string $key): string
    {
        $value = $this->string($key, 7, 30, 'Phone number');
        $digits = preg_replace('/\D/', '', $value) ?? '';
        if (!isset($this->errors[$key]) && (!preg_match('/^\+?[\d\s().-]+$/', $value) || strlen($digits) < 7 || strlen($digits) > 15)) {
            $this->errors[$key] = 'Please enter a valid phone number (7 to 15 digits).';
        }
        return $value;
    }

    /** @param string[] $options */
    public function oneOf(string $key, array $options, string $label): string
    {
        $value = $this->body[$key] ?? '';
        if (!is_string($value) || !in_array($value, $options, true)) {
            $this->errors[$key] = "Please choose a valid $label.";
            return '';
        }
        return $value;
    }

    public function int(string $key, int $min, int $max, string $label): int
    {
        $value = $this->body[$key] ?? null;
        if (is_string($value) && preg_match('/^-?\d+$/', $value)) {
            $value = (int) $value;
        }
        if (!is_int($value) || $value < $min || $value > $max) {
            $this->errors[$key] = "$label must be a whole number from $min to $max.";
            return $min;
        }
        return $value;
    }

    public function bool(string $key): bool
    {
        $value = $this->body[$key] ?? false;
        return $value === true || $value === 1 || $value === '1' || $value === 'true';
    }

    public function httpsUrl(string $key, string $label): string
    {
        $value = $this->string($key, 0, 500, $label, false);
        if ($value !== '' && (filter_var($value, FILTER_VALIDATE_URL) === false || parse_url($value, PHP_URL_SCHEME) !== 'https')) {
            $this->errors[$key] = "$label must be an https:// URL.";
        }
        return $value;
    }

    /** Returns a normalised https://www.youtube.com/watch?v=ID URL. */
    public function youtubeUrl(string $key): string
    {
        return $this->mediaUrl($key);
    }

    /** YouTube watch URL or Instagram reel URL, stored in youtube_url. */
    public function mediaUrl(string $key): string
    {
        $value = $this->string($key, 11, 255, 'Video link');
        if (isset($this->errors[$key])) {
            return '';
        }
        $id = youtube_id($value);
        if ($id !== null) {
            return 'https://www.youtube.com/watch?v=' . $id;
        }
        $code = instagram_reel_code($value);
        if ($code !== null) {
            return 'https://www.instagram.com/reel/' . $code . '/';
        }
        $this->errors[$key] = 'Paste a YouTube link or an Instagram reel link.';
        return '';
    }

    public function videoCategory(string $key): string
    {
        $value = $this->string($key, 2, 80, 'Section');
        if (!isset($this->errors[$key]) && !in_array($value, video_categories(), true)) {
            $this->errors[$key] = 'Please choose a section.';
        }
        return $value;
    }

    public function id(): int
    {
        return $this->int('id', 1, PHP_INT_MAX, 'id');
    }

    public function assertValid(): void
    {
        if ($this->errors) {
            throw new HttpError(422, 'Please correct the highlighted fields.', $this->errors);
        }
    }
}

function youtube_id(string $url): ?string
{
    $url = trim($url);
    if (preg_match('/^[\w-]{11}$/', $url)) {
        return $url;
    }
    $parts = parse_url($url);
    if (!$parts || !isset($parts['host'])) {
        return null;
    }
    $host = preg_replace('/^(www\.|m\.)/', '', strtolower($parts['host']));
    $path = $parts['path'] ?? '';
    $id = null;
    if ($host === 'youtu.be') {
        $id = explode('/', ltrim($path, '/'))[0] ?? null;
    } elseif ($host === 'youtube.com' || $host === 'youtube-nocookie.com') {
        if ($path === '/watch') {
            parse_str($parts['query'] ?? '', $query);
            $id = is_string($query['v'] ?? null) ? $query['v'] : null;
        } elseif (preg_match('#^/(embed|shorts|live|v)/([\w-]{11})#', $path, $m)) {
            $id = $m[2];
        }
    }
    return ($id !== null && preg_match('/^[\w-]{11}$/', $id)) ? $id : null;
}

/** @return list<string> */
function video_categories(): array
{
    return ['Documentaries', 'Podcasts', 'Advertisement', 'Viral Reels', 'Matrix Science Academy'];
}

function instagram_reel_code(string $url): ?string
{
    $parts = parse_url(trim($url));
    if (!$parts || !isset($parts['host'], $parts['path'])) {
        return null;
    }
    $host = preg_replace('/^www\./', '', strtolower($parts['host']));
    if ($host !== 'instagram.com') {
        return null;
    }
    if (!preg_match('#/reel/([\w-]+)#', $parts['path'], $m)) {
        return null;
    }
    return $m[1];
}

// ---------------------------------------------------------------- mappers (DB row -> API JSON)

function iso_utc(?string $value): ?string
{
    return $value === null ? null : str_replace(' ', 'T', $value) . 'Z';
}

function map_contact(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'fullName' => $r['full_name'],
        'email' => $r['email'],
        'phone' => $r['phone'],
        'serviceInterest' => $r['service_interest'],
        'message' => $r['message'],
        'status' => $r['status'],
        'createdAt' => iso_utc($r['created_at']),
        'updatedAt' => iso_utc($r['updated_at']),
    ];
}

function map_review(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'customerName' => $r['customer_name'],
        'customerTitle' => $r['customer_title'] ?? '',
        'reviewText' => $r['review_text'],
        'rating' => (int) $r['rating'],
        'profileImage' => $r['profile_image'] ?? '',
        'isPublished' => (bool) $r['is_published'],
        'createdAt' => iso_utc($r['created_at']),
        'updatedAt' => iso_utc($r['updated_at']),
    ];
}

function map_video(array $r): array
{
    return [
        'id' => (int) $r['id'],
        'title' => $r['title'],
        'description' => $r['description'] ?? '',
        'youtubeUrl' => $r['youtube_url'],
        'category' => $r['category'] ?? 'Documentaries',
        'displayOrder' => (int) $r['display_order'],
        'isPublished' => (bool) $r['is_published'],
        'createdAt' => iso_utc($r['created_at']),
        'updatedAt' => iso_utc($r['updated_at']),
    ];
}

/** Fetches one row by id or throws 404. */
function find_or_404(string $table, int $id, string $label): array
{
    $allowed = ['contact_requests', 'reviews', 'youtube_videos'];
    if (!in_array($table, $allowed, true)) {
        throw new LogicException('Unknown table');
    }
    $stmt = db()->prepare("SELECT * FROM `$table` WHERE id = ?");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if (!$row) {
        throw new HttpError(404, "$label not found. It may have been deleted.");
    }
    return $row;
}
