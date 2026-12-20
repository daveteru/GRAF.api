import { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { buildPaginationMeta } from "../../utils/pagination.js";
import {
  CreatePortfolioContentDTO,
  CreatePortfolioDTO,
  UpdatePortfolioContentDTO,
  UpdatePortfolioDTO,
} from "./portfolio.dto.js";

// Display order for contents; ties broken by insertion order.
const displayOrder = [{ orderIndex: "asc" as const }, { id: "asc" as const }];

const contentSelect = {
  id: true,
  portfolioId: true,
  imageUrl: true,
  orderIndex: true,
  isHeroImage: true,
  isHighlight: true,
  createdAt: true,
  updatedAt: true,
} as const;

const portfolioSelect = {
  id: true,
  title: true,
  location: true,
  category: true,
  isDarkMode: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, name: true } },
} as const;

// Detail views carry every content; the paginated list only the hero image.
const portfolioDetailSelect = {
  ...portfolioSelect,
  contents: {
    select: contentSelect,
    orderBy: displayOrder,
  },
} as const;

export class PortfolioService {
  constructor(private prisma: PrismaClient) {}

  // ###########################################################################
  // lookups
  // ###########################################################################

  private getPortfolioId = async (id: number) => {
    const portfolio = await this.prisma.portfolio.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!portfolio) {
      throw new ApiError("Portfolio not found", 404);
    }

    return portfolio.id;
  };

  private getOwnContent = async (id: number) => {
    const content = await this.prisma.portfolioContent.findUnique({
      where: { id },
      select: { id: true, portfolioId: true },
    });

    if (!content) {
      throw new ApiError("Portfolio content not found", 404);
    }

    return content;
  };

  // An unknown id is the client's mistake, so 400 rather than a foreign-key
  // 500 from the database.
  private assertAuthorExists = async (authorId: number) => {
    const author = await this.prisma.author.findUnique({
      where: { id: authorId },
      select: { id: true },
    });

    if (!author) {
      throw new ApiError(`Author ${authorId} does not exist`, 400);
    }
  };

  // ###########################################################################
  // portfolio
  // ###########################################################################

  getPortfolios = async (page: number, limit: number) => {
    const [portfolios, total] = await this.prisma.$transaction([
      this.prisma.portfolio.findMany({
        select: {
          ...portfolioSelect,
          contents: {
            where: { isHeroImage: true },
            select: { imageUrl: true },
            take: 1,
          },
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.portfolio.count(),
    ]);

    // null until one of the portfolio's contents is marked as the hero image.
    const data = portfolios.map(({ contents, ...portfolio }) => ({
      ...portfolio,
      heroImageUrl: contents[0]?.imageUrl ?? null,
    }));

    return { data, meta: buildPaginationMeta(page, limit, total) };
  };

  getPortfolio = async (id: number) => {
    const portfolio = await this.prisma.portfolio.findUnique({
      where: { id },
      select: portfolioDetailSelect,
    });

    if (!portfolio) {
      throw new ApiError("Portfolio not found", 404);
    }

    return portfolio;
  };

  createPortfolio = async (body: CreatePortfolioDTO) => {
    await this.assertAuthorExists(body.authorId);

    return this.prisma.portfolio.create({
      data: {
        authorId: body.authorId,
        title: body.title.trim(),
        location: body.location.trim(),
        category: body.category,
        isDarkMode: body.isDarkMode ?? false,
      },
      select: portfolioSelect,
    });
  };

  updatePortfolio = async (id: number, body: UpdatePortfolioDTO) => {
    const portfolioId = await this.getPortfolioId(id);

    if (body.authorId !== undefined) {
      await this.assertAuthorExists(body.authorId);
    }

    return this.prisma.portfolio.update({
      where: { id: portfolioId },
      data: {
        authorId: body.authorId,
        title: body.title?.trim(),
        location: body.location?.trim(),
        category: body.category,
        isDarkMode: body.isDarkMode,
      },
      select: portfolioSelect,
    });
  };

  // Hard delete; the contents go with it via onDelete: Cascade.
  deletePortfolio = async (id: number) => {
    const portfolioId = await this.getPortfolioId(id);

    await this.prisma.portfolio.delete({ where: { id: portfolioId } });

    return { message: "Portfolio deleted" };
  };

  // ###########################################################################
  // portfolio content
  // ###########################################################################

  // Only one content per portfolio can be the hero image: unsets the current
  // one, then runs `write` in the same transaction. A partial unique index
  // (see the portfolio_one_hero_image migration) backs this up, so when two
  // requests race, the loser gets a 409 instead of a second hero image.
  private writeAsHero = async <T>(
    portfolioId: number,
    write: (tx: Prisma.TransactionClient) => Promise<T>,
  ) => {
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.portfolioContent.updateMany({
          where: { portfolioId, isHeroImage: true },
          data: { isHeroImage: false },
        });

        return write(tx);
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ApiError(
          "The hero image was just changed by another request, try again",
          409,
          { code: "HERO_IMAGE_CONFLICT" },
        );
      }
      throw error;
    }
  };

  getContents = async (portfolioId: number) => {
    const ownId = await this.getPortfolioId(portfolioId);

    return this.prisma.portfolioContent.findMany({
      where: { portfolioId: ownId },
      select: contentSelect,
      orderBy: displayOrder,
    });
  };

  createContent = async (
    portfolioId: number,
    body: CreatePortfolioContentDTO,
  ) => {
    const ownId = await this.getPortfolioId(portfolioId);

    let orderIndex = body.orderIndex ?? undefined;

    if (orderIndex === undefined) {
      const last = await this.prisma.portfolioContent.aggregate({
        where: { portfolioId: ownId },
        _max: { orderIndex: true },
      });
      orderIndex = (last._max.orderIndex ?? 0) + 1;
    }

    const isHeroImage = body.isHeroImage ?? false;
    const create = (db: Prisma.TransactionClient) =>
      db.portfolioContent.create({
        data: {
          portfolioId: ownId,
          imageUrl: body.imageUrl.trim(),
          orderIndex,
          isHeroImage,
          isHighlight: body.isHighlight ?? false,
        },
        select: contentSelect,
      });

    return isHeroImage ? this.writeAsHero(ownId, create) : create(this.prisma);
  };

  updateContent = async (
    contentId: number,
    body: UpdatePortfolioContentDTO,
  ) => {
    const { id, portfolioId } = await this.getOwnContent(contentId);

    const update = (db: Prisma.TransactionClient) =>
      db.portfolioContent.update({
        where: { id },
        data: {
          imageUrl: body.imageUrl?.trim(),
          orderIndex: body.orderIndex,
          isHeroImage: body.isHeroImage,
          isHighlight: body.isHighlight,
        },
        select: contentSelect,
      });

    return body.isHeroImage
      ? this.writeAsHero(portfolioId, update)
      : update(this.prisma);
  };

  deleteContent = async (contentId: number) => {
    const { id } = await this.getOwnContent(contentId);

    await this.prisma.portfolioContent.delete({ where: { id } });

    return { message: "Portfolio content deleted" };
  };
}
