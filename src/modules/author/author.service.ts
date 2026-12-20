import { PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { buildPaginationMeta } from "../../utils/pagination.js";
import { CreateAuthorDTO, UpdateAuthorDTO } from "./author.dto.js";

const authorSelect = {
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class AuthorService {
  constructor(private prisma: PrismaClient) {}

  private getAuthorId = async (id: number) => {
    const author = await this.prisma.author.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!author) {
      throw new ApiError("Author not found", 404);
    }

    return author.id;
  };

  getAuthors = async (page: number, limit: number) => {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.author.findMany({
        select: authorSelect,
        orderBy: { name: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.author.count(),
    ]);

    return { data, meta: buildPaginationMeta(page, limit, total) };
  };

  getAuthor = async (id: number) => {
    const author = await this.prisma.author.findUnique({
      where: { id },
      select: authorSelect,
    });

    if (!author) {
      throw new ApiError("Author not found", 404);
    }

    return author;
  };

  createAuthor = async (body: CreateAuthorDTO) => {
    return this.prisma.author.create({
      data: { name: body.name.trim() },
      select: authorSelect,
    });
  };

  updateAuthor = async (id: number, body: UpdateAuthorDTO) => {
    const authorId = await this.getAuthorId(id);

    return this.prisma.author.update({
      where: { id: authorId },
      data: { name: body.name.trim() },
      select: authorSelect,
    });
  };

  // Homepages, blogs and portfolios reference authors with onDelete: Restrict,
  // so the delete would fail at the database anyway — checked first so the client
  // gets a 409 explaining why instead of a 500.
  deleteAuthor = async (id: number) => {
    const authorId = await this.getAuthorId(id);

    const [homepageCount, blogCount, portfolioCount] = await this.prisma.$transaction([
      this.prisma.homepage.count({ where: { authorId } }),
      this.prisma.blog.count({ where: { authorId } }),
      this.prisma.portfolio.count({ where: { authorId } }),
    ]);

    if (homepageCount > 0 || blogCount > 0 || portfolioCount > 0) {
      throw new ApiError(
        "Author is still used by a homepage, blog or portfolio and cannot be deleted",
        409,
        {
          code: "AUTHOR_IN_USE",
          details: { homepageCount, blogCount, portfolioCount },
        },
      );
    }

    await this.prisma.author.delete({ where: { id: authorId } });

    return { message: "Author deleted" };
  };
}
