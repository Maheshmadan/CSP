-- Customer reviews shown on the website when is_published = 1.
-- customer_title (e.g. "CEO, Urban Trend") is shown under the name, as in the design.
CREATE TABLE IF NOT EXISTS reviews (
  id             INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  customer_name  VARCHAR(120)     NOT NULL,
  customer_title VARCHAR(150)     NULL,
  review_text    TEXT             NOT NULL,
  rating         TINYINT UNSIGNED NOT NULL,
  profile_image  VARCHAR(500)     NULL,
  is_published   TINYINT(1)       NOT NULL DEFAULT 0,
  created_at     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reviews_published_created (is_published, created_at),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
