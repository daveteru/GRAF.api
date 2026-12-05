import { PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { buildPaginationMeta } from "../../utils/pagination.js";
import { CreateLocationDTO, UpdateLocationDTO } from "./location.dto.js";

const locationSelect = {
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class LocationService {
  constructor(private prisma: PrismaClient) {}

  private getLocationId = async (id: number) => {
    const location = await this.prisma.location.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!location) {
      throw new ApiError("Location not found", 404);
    }

    return location.id;
  };

  getLocations = async (page: number, limit: number) => {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.location.findMany({
        select: locationSelect,
        orderBy: { name: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.location.count(),
    ]);

    return { data, meta: buildPaginationMeta(page, limit, total) };
  };

  getLocation = async (id: number) => {
    const location = await this.prisma.location.findUnique({
      where: { id },
      select: locationSelect,
    });

    if (!location) {
      throw new ApiError("Location not found", 404);
    }

    return location;
  };

  createLocation = async (body: CreateLocationDTO) => {
    return this.prisma.location.create({
      data: { name: body.name.trim() },
      select: locationSelect,
    });
  };

  updateLocation = async (id: number, body: UpdateLocationDTO) => {
    const locationId = await this.getLocationId(id);

    return this.prisma.location.update({
      where: { id: locationId },
      data: { name: body.name.trim() },
      select: locationSelect,
    });
  };

  // Homepage heroes and gallery images reference locations with
  // onDelete: Restrict — checked first so the client gets a 409, not a 500.
  deleteLocation = async (id: number) => {
    const locationId = await this.getLocationId(id);

    const [homepageCount, galleryCount] = await this.prisma.$transaction([
      this.prisma.homepage.count({ where: { heroImageLocationId: locationId } }),
      this.prisma.homepageGallery.count({ where: { locationId } }),
    ]);

    if (homepageCount > 0 || galleryCount > 0) {
      throw new ApiError(
        "Location is still used by a homepage or gallery image and cannot be deleted",
        409,
        { code: "LOCATION_IN_USE", details: { homepageCount, galleryCount } },
      );
    }

    await this.prisma.location.delete({ where: { id: locationId } });

    return { message: "Location deleted" };
  };
}
