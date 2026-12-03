-- YouTube videos embedded on the website. Only the URL is stored; video files stay on YouTube.
-- youtube_url is normalised by the API to https://www.youtube.com/watch?v=<11-char id>.
CREATE TABLE IF NOT EXISTS youtube_videos (
  id            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  title         VARCHAR(150)      NOT NULL,
  description   TEXT              NULL,
  youtube_url   VARCHAR(255)      NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_published  TINYINT(1)        NOT NULL DEFAULT 0,
  created_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_youtube_videos_published_order (is_published, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
