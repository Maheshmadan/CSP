-- Enquiries submitted through the website contact form.
CREATE TABLE IF NOT EXISTS contact_requests (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name        VARCHAR(120) NOT NULL,
  email            VARCHAR(190) NOT NULL,
  phone            VARCHAR(30)  NOT NULL,
  service_interest VARCHAR(60)  NOT NULL,
  message          TEXT         NOT NULL,
  status           ENUM('new', 'contacted', 'closed') NOT NULL DEFAULT 'new',
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_requests_status_created (status, created_at),
  KEY idx_contact_requests_created (created_at),
  KEY idx_contact_requests_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
