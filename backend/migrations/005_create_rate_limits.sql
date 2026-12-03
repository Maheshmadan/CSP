-- Supporting table (not part of the original list): throttles login attempts and
-- contact-form submissions per client. Stores a SHA-256 hash, never the raw IP address.
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket       VARCHAR(40)  NOT NULL,
  key_hash     CHAR(64)     NOT NULL,
  attempts     INT UNSIGNED NOT NULL DEFAULT 0,
  window_start DATETIME     NOT NULL,
  PRIMARY KEY (bucket, key_hash),
  KEY idx_rate_limits_window (window_start)
) ENGINE=InnoDB DEFAULT CHARSET=ascii COLLATE=ascii_bin;
