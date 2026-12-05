import { PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import {
  CreateAboutUsImageDTO,
  SaveAboutUsDTO,
  UpdateAboutUsImageDTO,
} from "./aboutus.dto.js";

// About us is a single record, always stored under this id (see the AboutUs
// model in schema.prisma). Its additional images all point at it.
const ABOUT_US_ID = 1;

// Display order for sortable children; ties broken by insertion order. Kept
// outside the `as const` selects below — a readonly array is not accepted by
// Prisma's orderBy type.
const displayOrder = [{ sortOrder: "asc" as const }, { id: "asc" as const }];

const aboutUsImageSelect = {
  id: true,
  name: true,
  imageUrl: true,
  sortOrder: true,
  createdAt: true,
} as const;

const aboutUsSelect = {
  title1: true,
  title2: true,
  subtitle1: true,
  subtitle2: true,
  body1: true,
  body2: true,
  image1Url: true,
  image2Url: true,
  image3Url: true,
  image4Url: true,
  createdAt: true,
  updatedAt: true,
  additionalImages: {
    select: aboutUsImageSelect,
    orderBy: displayOrder,
  },
} as const;

export class AboutUsService {
  constructor(private prisma: PrismaClient) {}

  // ###########################################################################
  // lookups
  // ###########################################################################

  // Images hang off the about-us record (foreign key), so it has to have been
  // saved at least once before any can be added.
  private assertAboutUsExists = async () => {
    const aboutUs = await this.prisma.aboutUs.findUnique({
      where: { id: ABOUT_US_ID },
      select: { id: true },
    });

    if (!aboutUs) {
      throw new ApiError(
        "Save the about us section before adding images",
        409,
        { code: "ABOUT_US_NOT_SET_UP" },
      );
    }
  };

  private getImageId = async (id: number) => {
    const image = await this.prisma.aboutUsAdditionalImage.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!image) {
      throw new ApiError("About us image not found", 404);
    }

    return image.id;
  };

  // ###########################################################################
  // about us
  // ###########################################################################

  // The section plus its additional images, in display order.
  getAboutUs = async () => {
    const aboutUs = await this.prisma.aboutUs.findUnique({
      where: { id: ABOUT_US_ID },
      select: aboutUsSelect,
    });

    if (!aboutUs) {
      throw new ApiError("About us has not been set up yet", 404);
    }

    return aboutUs;
  };

  // Creates the record the first time, overwrites it after that. The
  // additional images are untouched — they have their own routes.
  saveAboutUs = async (body: SaveAboutUsDTO) => {
    const data = {
      title1: body.title1.trim(),
      title2: body.title2.trim(),
      subtitle1: body.subtitle1.trim(),
      subtitle2: body.subtitle2.trim(),
      body1: body.body1,
      body2: body.body2,
      image1Url: body.image1Url.trim(),
      image2Url: body.image2Url.trim(),
      image3Url: body.image3Url.trim(),
      image4Url: body.image4Url.trim(),
    };

    return this.prisma.aboutUs.upsert({
      where: { id: ABOUT_US_ID },
      create: { id: ABOUT_US_ID, ...data },
      update: data,
      select: aboutUsSelect,
    });
  };

  // ###########################################################################
  // about us additional images
  // ###########################################################################

  // An empty list (not a 404) when the section hasn't been saved yet — there
  // are simply no images.
  getImages = async () => {
    return this.prisma.aboutUsAdditionalImage.findMany({
      where: { aboutUsId: ABOUT_US_ID },
      select: aboutUsImageSelect,
      orderBy: displayOrder,
    });
  };

  createImage = async (body: CreateAboutUsImageDTO) => {
    await this.assertAboutUsExists();

    let sortOrder = body.sortOrder;

    if (sortOrder === undefined) {
      const last = await this.prisma.aboutUsAdditionalImage.aggregate({
        where: { aboutUsId: ABOUT_US_ID },
        _max: { sortOrder: true },
      });
      sortOrder = (last._max.sortOrder ?? 0) + 1;
    }

    return this.prisma.aboutUsAdditionalImage.create({
      data: {
        aboutUsId: ABOUT_US_ID,
        name: body.name.trim(),
        imageUrl: body.imageUrl.trim(),
        sortOrder,
      },
      select: aboutUsImageSelect,
    });
  };

  updateImage = async (imageId: number, body: UpdateAboutUsImageDTO) => {
    const ownId = await this.getImageId(imageId);

    return this.prisma.aboutUsAdditionalImage.update({
      where: { id: ownId },
      data: {
        name: body.name?.trim(),
        imageUrl: body.imageUrl?.trim(),
        sortOrder: body.sortOrder,
      },
      select: aboutUsImageSelect,
    });
  };

  deleteImage = async (imageId: number) => {
    const ownId = await this.getImageId(imageId);

    await this.prisma.aboutUsAdditionalImage.delete({ where: { id: ownId } });

    return { message: "About us image deleted" };
  };
}
