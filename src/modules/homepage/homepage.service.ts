import { PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { buildPaginationMeta } from "../../utils/pagination.js";
import {
  CreateHomepageDTO,
  CreateHomepageGalleryDTO,
  UpdateHomepageDTO,
  UpdateHomepageGalleryDTO,
} from "./homepage.dto.js";

// Display order for sortable children; ties broken by insertion order. Kept
// outside the `as const` selects below — a readonly array is not accepted by
// Prisma's orderBy type.
const displayOrder = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

const gallerySelect = {
  id: true,
  homepageId: true,
  imageUrl: true,
  category: true,
  sortOrder: true,
  createdAt: true,
  location: { select: { id: true, name: true } },
} as const;

const homepageSelect = {
  id: true,
  title: true,
  slug: true,
  heroImageUrl: true,
  heroImageCategory: true,
  heroVideoUrl: true,
  isHomepage: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, name: true } },
  heroImageLocation: { select: { id: true, name: true } },
} as const;

// Detail views carry the gallery too; the paginated list leaves it out.
const homepageDetailSelect = {
  ...homepageSelect,
  galleries: {
    select: gallerySelect,
    orderBy: displayOrder,
  },
} as const;

export class HomepageService {
  constructor(private prisma: PrismaClient) {}

  // ###########################################################################
  // lookups
  // ###########################################################################

  private getHomepageId = async (id: number) => {
    const homepage = await this.prisma.homepage.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!homepage) {
      throw new ApiError("Homepage not found", 404);
    }

    return homepage.id;
  };

  private getGalleryId = async (id: number) => {
    const gallery = await this.prisma.homepageGallery.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!gallery) {
      throw new ApiError("Gallery image not found", 404);
    }

    return gallery.id;
  };

  // Author and location are picked from existing records, never free text
  // (PRD §1.2) — an unknown id is the client's mistake, so 400 rather than a
  // foreign-key 500 from the database.
  private assertAuthorExists = async (authorId: number) => {
    const author = await this.prisma.author.findUnique({
      where: { id: authorId },
      select: { id: true },
    });

    if (!author) {
      throw new ApiError(`Author ${authorId} does not exist`, 400);
    }
  };

  private assertLocationExists = async (locationId: number) => {
    const location = await this.prisma.location.findUnique({
      where: { id: locationId },
      select: { id: true },
    });

    if (!location) {
      throw new ApiError(`Location ${locationId} does not exist`, 400);
    }
  };

  private assertSlugAvailable = async (slug: string, excludeId?: number) => {
    const existing = await this.prisma.homepage.findUnique({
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
  // homepage
  // ###########################################################################

  getHomepages = async (page: number, limit: number) => {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.homepage.findMany({
        select: homepageSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.homepage.count(),
    ]);

    return { data, meta: buildPaginationMeta(page, limit, total) };
  };

  // The entry flagged isHomepage — what the site shows at its root.
  getMainHomepage = async () => {
    const homepage = await this.prisma.homepage.findFirst({
      where: { isHomepage: true },
      select: homepageDetailSelect,
    });

    if (!homepage) {
      throw new ApiError("No homepage has been set as the main homepage", 404);
    }

    return homepage;
  };

  getHomepageBySlug = async (slug: string) => {
    const homepage = await this.prisma.homepage.findUnique({
      where: { slug },
      select: homepageDetailSelect,
    });

    if (!homepage) {
      throw new ApiError("Homepage not found", 404);
    }

    return homepage;
  };

  getHomepage = async (id: number) => {
    const homepage = await this.prisma.homepage.findUnique({
      where: { id },
      select: homepageDetailSelect,
    });

    if (!homepage) {
      throw new ApiError("Homepage not found", 404);
    }

    return homepage;
  };

  createHomepage = async (body: CreateHomepageDTO) => {
    await this.assertAuthorExists(body.authorId);
    await this.assertLocationExists(body.heroImageLocationId);
    await this.assertSlugAvailable(body.slug);

    const isHomepage = body.isHomepage ?? false;

    // Only one entry can be the main homepage: setting it here unsets it
    // everywhere else in the same transaction.
    return this.prisma.$transaction(async (tx) => {
      if (isHomepage) {
        await tx.homepage.updateMany({
          where: { isHomepage: true },
          data: { isHomepage: false },
        });
      }

      return tx.homepage.create({
        data: {
          title: body.title.trim(),
          authorId: body.authorId,
          slug: body.slug,
          heroImageUrl: body.heroImageUrl.trim(),
          heroImageCategory: body.heroImageCategory,
          heroImageLocationId: body.heroImageLocationId,
          heroVideoUrl: body.heroVideoUrl?.trim() || null,
          isHomepage,
        },
        select: homepageSelect,
      });
    });
  };

  updateHomepage = async (id: number, body: UpdateHomepageDTO) => {
    const homepageId = await this.getHomepageId(id);

    if (body.authorId !== undefined) {
      await this.assertAuthorExists(body.authorId);
    }
    if (body.heroImageLocationId !== undefined) {
      await this.assertLocationExists(body.heroImageLocationId);
    }
    if (body.slug !== undefined) {
      await this.assertSlugAvailable(body.slug, homepageId);
    }

    return this.prisma.$transaction(async (tx) => {
      if (body.isHomepage) {
        await tx.homepage.updateMany({
          where: { isHomepage: true, id: { not: homepageId } },
          data: { isHomepage: false },
        });
      }

      return tx.homepage.update({
        where: { id: homepageId },
        data: {
          title: body.title?.trim(),
          authorId: body.authorId,
          slug: body.slug,
          heroImageUrl: body.heroImageUrl?.trim(),
          heroImageCategory: body.heroImageCategory,
          heroImageLocationId: body.heroImageLocationId,
          heroVideoUrl:
            body.heroVideoUrl === undefined
              ? undefined
              : body.heroVideoUrl?.trim() || null,
          isHomepage: body.isHomepage,
        },
        select: homepageSelect,
      });
    });
  };

  // Hard delete; the gallery goes with it via onDelete: Cascade.
  deleteHomepage = async (id: number) => {
    const homepageId = await this.getHomepageId(id);

    await this.prisma.homepage.delete({ where: { id: homepageId } });

    return { message: "Homepage deleted" };
  };

  // ###########################################################################
  // homepage gallery
  // ###########################################################################

  getGalleries = async (homepageId: number) => {
    const ownId = await this.getHomepageId(homepageId);

    return this.prisma.homepageGallery.findMany({
      where: { homepageId: ownId },
      select: gallerySelect,
      orderBy: displayOrder,
    });
  };

  createGallery = async (homepageId: number, body: CreateHomepageGalleryDTO) => {
    const ownId = await this.getHomepageId(homepageId);
    await this.assertLocationExists(body.locationId);

    let sortOrder = body.sortOrder;

    if (sortOrder === undefined) {
      const last = await this.prisma.homepageGallery.aggregate({
        where: { homepageId: ownId },
        _max: { sortOrder: true },
      });
      sortOrder = (last._max.sortOrder ?? 0) + 1;
    }

    return this.prisma.homepageGallery.create({
      data: {
        homepageId: ownId,
        imageUrl: body.imageUrl.trim(),
        category: body.category,
        locationId: body.locationId,
        sortOrder,
      },
      select: gallerySelect,
    });
  };

  updateGallery = async (galleryId: number, body: UpdateHomepageGalleryDTO) => {
    const ownId = await this.getGalleryId(galleryId);

    if (body.locationId !== undefined) {
      await this.assertLocationExists(body.locationId);
    }

    return this.prisma.homepageGallery.update({
      where: { id: ownId },
      data: {
        imageUrl: body.imageUrl?.trim(),
        category: body.category,
        locationId: body.locationId,
        sortOrder: body.sortOrder,
      },
      select: gallerySelect,
    });
  };

  deleteGallery = async (galleryId: number) => {
    const ownId = await this.getGalleryId(galleryId);

    await this.prisma.homepageGallery.delete({ where: { id: ownId } });

    return { message: "Gallery image deleted" };
  };
}
