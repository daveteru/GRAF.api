-- CreateTable
CREATE TABLE "portfolios" (
    "id" SERIAL NOT NULL,
    "author_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "portfolios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_contents" (
    "id" SERIAL NOT NULL,
    "portfolio_id" INTEGER NOT NULL,
    "image_url" TEXT NOT NULL,
    "order_index" INTEGER NOT NULL,
    "is_hero_image" BOOLEAN NOT NULL DEFAULT false,
    "is_highlight" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "portfolio_contents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "portfolios_author_id_idx" ON "portfolios"("author_id");

-- CreateIndex
CREATE INDEX "portfolio_contents_portfolio_id_order_index_idx" ON "portfolio_contents"("portfolio_id", "order_index");

-- AddForeignKey
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "authors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_contents" ADD CONSTRAINT "portfolio_contents_portfolio_id_fkey" FOREIGN KEY ("portfolio_id") REFERENCES "portfolios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
