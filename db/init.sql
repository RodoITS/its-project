-- -----------------------------------------------------------------------------
-- Schema iniziale - eseguito da MySQL solo al primo avvio (volume vuoto)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS items (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO items (name) VALUES
  ('Primo item'),
  ('Secondo item'),
  ('Terzo item');
