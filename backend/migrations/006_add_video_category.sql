-- Section label for each video (Documentaries, Podcasts, Advertisement, and so on).
-- The public page groups videos by this column. Existing rows default to Documentaries.
ALTER TABLE youtube_videos
  ADD COLUMN category VARCHAR(80) NOT NULL DEFAULT 'Documentaries' AFTER description;
