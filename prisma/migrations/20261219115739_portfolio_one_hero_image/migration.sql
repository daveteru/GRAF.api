-- At most one hero image per portfolio. Partial, so any number of contents
-- can have is_hero_image = false.
CREATE UNIQUE INDEX "portfolio_contents_one_hero_image_key" ON "portfolio_contents"("portfolio_id") WHERE "is_hero_image";
