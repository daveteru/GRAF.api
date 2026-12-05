import {
  BlogContentType,
  BlogStatus,
  PrismaClient,
} from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { buildPaginationMeta } from "../../utils/pagination.js";
import {
  CreateBlogContentDTO,
  CreateBlogDTO,
  UpdateBlogContentDTO,
  UpdateBlogDTO,
} from "./blog.dto.js";

// Display order for sortable children; ties broken by insertion order. Kept
// outside the `as const` selects below — a readonly array is not accepted by
// Prisma's orderBy type.
const displayOrder = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

const blogContentSelect = {
  id: true,
  blogId: true,
  contentType: true,
  contentData: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
} as const;

const blogSelect = {
  id: true,
  title: true,
  slug: true,
  heroImageUrl: true,
  status: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, name: true } },
} as const;

// Detail views carry the content blocks, in display order; the paginated list
// leaves them out.
const blogDetailSelect = {
  ...blogSelect,
  contents: {
    select: blogContentSelect,
    orderBy: displayOrder,
  },
} as const;

// #############################################################################
// content data validation
// #############################################################################

// The keys each content type's JSON may carry, as specified in the PRD (§5.2).
// Unknown keys are rejected rather than stored, so a typo (e.g. `imageUrl` for
// `image_url`) surfaces as a 400 instead of a block that silently renders
// empty. A new content type is a new enum value plus an entry here — no new
// columns.
const CONTENT_FIELDS: Record<
  BlogContentType,
  { required: readonly string[]; optional: readonly string[] }
> = {
  TEXT: { required: ["body"], optional: [] },
  PHOTO: { required: ["image_url"], optional: ["caption"] },
  VENDOR: { required: ["vendor_name"], optional: ["vendor_url"] },
  VIDEO: { required: ["video_url"], optional: ["thumbnail_url"] },
};

// At most one VENDOR block per blog (PRD §5.2 business rules).
const SINGLE_PER_BLOG: readonly BlogContentType[] = [BlogContentType.VENDOR];

type ContentData = Record<string, string | null>;

const parseContentData = (type: BlogContentType, input: unknown) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new ApiError("contentData must be an object", 400);
  }

  const data = input as Record<string, unknown>;
  const { required, optional } = CONTENT_FIELDS[type];
  const allowed = new Set([...required, ...optional]);

  const unknownKeys = Object.keys(data).filter((key) => !allowed.has(key));
  if (unknownKeys.length > 0) {
    throw new ApiError(
      `contentData for ${type} does not accept: ${unknownKeys.join(", ")} ` +
        `(allowed: ${[...allowed].join(", ")})`,
      400,
    );
  }

  const result: ContentData = {};

  for (const key of required) {
    const value = data[key];

    if (typeof value !== "string" || value.trim() === "") {
      throw new ApiError(
        `contentData.${key} is required for ${type} and must be a non-empty string`,
        400,
      );
    }

    result[key] = value.trim();
  }

  for (const key of optional) {
    const value = data[key];

    if (value === undefined) continue;

    if (value !== null && typeof value !== "string") {
      throw new ApiError(`contentData.${key} must be a string or null`, 400);
    }

    result[key] = value?.trim() || null;
  }

  return result;
};

export class BlogService {
  constructor(private prisma: PrismaClient) {}

  // ###########################################################################
  // lookups
  // ###########################################################################

  private getBlog = async (id: number) => {
    const blog = await this.prisma.blog.findUnique({
      where: { id },
      select: { id: true, publishedAt: true },
    });

    if (!blog) {
      throw new ApiError("Blog not found", 404);
    }

    return blog;
  };

  private getContent = async (id: number) => {
    const content = await this.prisma.blogContent.findUnique({
      where: { id },
      select: { id: true, blogId: true, contentType: true, contentData: true },
    });

    if (!content) {
      throw new ApiError("Blog content not found", 404);
    }

    return content;
  };

  private assertAuthorExists = async (authorId: number) => {
    const author = await this.prisma.author.findUnique({
      where: { id: authorId },
      select: { id: true },
    });

    if (!author) {
      throw new ApiError(`Author ${authorId} does not exist`, 400);
    }
  };

  private assertSlugAvailable = async (slug: string, excludeId?: number) => {
    const existing = await this.prisma.blog.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (existing && existing.id !== excludeId) {
      throw new ApiError("Slug is already in use", 409, {
        code: "SLUG_TAKEN",
      });
    }
  };

  // ###########################################################################
  // blog
  // ###########################################################################

  getBlogs = async (page: number, limit: number, status?: BlogStatus) => {
    const where = status ? { status } : {};

    const [data, total] = await this.prisma.$transaction([
      this.prisma.blog.findMany({
        where,
        select: blogSelect,
        orderBy: [
          { publishedAt: { sort: "desc", nulls: "last" } },
          { createdAt: "desc" },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.blog.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(page, limit, total) };
  };

  getBlogBySlug = async (slug: string) => {
    const blog = await this.prisma.blog.findUnique({
      where: { slug },
      select: blogDetailSelect,
    });

    if (!blog) {
      throw new ApiError("Blog not found", 404);
    }

    return blog;
  };

  getBlogById = async (id: number) => {
    const blog = await this.prisma.blog.findUnique({
      where: { id },
      select: blogDetailSelect,
    });

    if (!blog) {
      throw new ApiError("Blog not found", 404);
    }

    return blog;
  };

  createBlog = async (body: CreateBlogDTO) => {
    await this.assertAuthorExists(body.authorId);
    await this.assertSlugAvailable(body.slug);

    const status = body.status ?? BlogStatus.DRAFT;

    let publishedAt: Date | null = body.publishedAt
      ? new Date(body.publishedAt)
      : null;
    if (status === BlogStatus.PUBLISHED && !publishedAt) {
      publishedAt = new Date();
    }

    return this.prisma.blog.create({
      data: {
        title: body.title.trim(),
        slug: body.slug,
        heroImageUrl: body.heroImageUrl.trim(),
        authorId: body.authorId,
        status,
        publishedAt,
      },
      select: blogSelect,
    });
  };

  updateBlog = async (id: number, body: UpdateBlogDTO) => {
    const blog = await this.getBlog(id);

    if (body.authorId !== undefined) {
      await this.assertAuthorExists(body.authorId);
    }
    if (body.slug !== undefined) {
      await this.assertSlugAvailable(body.slug, blog.id);
    }

    // undefined → leave as is; null → clear; string → set.
    let publishedAt: Date | null | undefined =
      body.publishedAt === undefined
        ? undefined
        : body.publishedAt === null
          ? null
          : new Date(body.publishedAt);

    // Publishing a post that has never had a date gets stamped with now.
    // Moving back to DRAFT keeps the date it already had.
    const finalPublishedAt =
      publishedAt === undefined ? blog.publishedAt : publishedAt;
    if (body.status === BlogStatus.PUBLISHED && !finalPublishedAt) {
      publishedAt = new Date();
    }

    return this.prisma.blog.update({
      where: { id: blog.id },
      data: {
        title: body.title?.trim(),
        slug: body.slug,
        heroImageUrl: body.heroImageUrl?.trim(),
        authorId: body.authorId,
        status: body.status,
        publishedAt,
      },
      select: blogSelect,
    });
  };

  // Hard delete; content blocks go with it via onDelete: Cascade.
  deleteBlog = async (id: number) => {
    const blog = await this.getBlog(id);

    await this.prisma.blog.delete({ where: { id: blog.id } });

    return { message: "Blog deleted" };
  };

  // ###########################################################################
  // blog content
  // ###########################################################################

  getContents = async (blogId: number) => {
    const blog = await this.getBlog(blogId);

    return this.prisma.blogContent.findMany({
      where: { blogId: blog.id },
      select: blogContentSelect,
      orderBy: displayOrder,
    });
  };

  createContent = async (blogId: number, body: CreateBlogContentDTO) => {
    const blog = await this.getBlog(blogId);
    const contentData = parseContentData(body.contentType, body.contentData);

    return this.prisma.$transaction(async (tx) => {
      if (SINGLE_PER_BLOG.includes(body.contentType)) {
        const existing = await tx.blogContent.count({
          where: { blogId: blog.id, contentType: body.contentType },
        });

        if (existing > 0) {
          throw new ApiError(
            `A blog can only have one ${body.contentType} section`,
            409,
            { code: "CONTENT_TYPE_LIMIT" },
          );
        }
      }

      let sortOrder = body.sortOrder;

      if (sortOrder === undefined) {
        const last = await tx.blogContent.aggregate({
          where: { blogId: blog.id },
          _max: { sortOrder: true },
        });
        sortOrder = (last._max.sortOrder ?? 0) + 1;
      }

      return tx.blogContent.create({
        data: {
          blogId: blog.id,
          contentType: body.contentType,
          contentData,
          sortOrder,
        },
        select: blogContentSelect,
      });
    });
  };

  updateContent = async (contentId: number, body: UpdateBlogContentDTO) => {
    const content = await this.getContent(contentId);

    const contentType = body.contentType ?? content.contentType;
    const typeChanged = contentType !== content.contentType;

    // Changing the type re-validates whichever data the block will end up
    // with — the new data if sent, otherwise the stored data — so a block
    // can never hold data that doesn't match its type.
    if (typeChanged && body.contentData === undefined) {
      throw new ApiError(
        "contentData is required when changing contentType",
        400,
      );
    }

    const contentData =
      body.contentData === undefined
        ? undefined
        : parseContentData(contentType, body.contentData);

    return this.prisma.$transaction(async (tx) => {
      if (typeChanged && SINGLE_PER_BLOG.includes(contentType)) {
        const existing = await tx.blogContent.count({
          where: {
            blogId: content.blogId,
            contentType,
            id: { not: content.id },
          },
        });

        if (existing > 0) {
          throw new ApiError(
            `A blog can only have one ${contentType} section`,
            409,
            { code: "CONTENT_TYPE_LIMIT" },
          );
        }
      }

      return tx.blogContent.update({
        where: { id: content.id },
        data: {
          contentType: body.contentType,
          contentData,
          sortOrder: body.sortOrder,
        },
        select: blogContentSelect,
      });
    });
  };

  deleteContent = async (contentId: number) => {
    const content = await this.getContent(contentId);

    await this.prisma.blogContent.delete({ where: { id: content.id } });

    return { message: "Blog content deleted" };
  };
}
