import { PrismaClient } from "../../generated/prisma/client.js";
import { PaginationMeta } from "../../lib/types.js";
import { ApiError } from "../../utils/api-error.js";
import { CreateSampleDTO } from "./sample.dto.js";

export class SampleService {
  constructor(private prisma: PrismaClient) {}

  getSamples = async (page: number, limit: number) => {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.sample.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.sample.count(),
    ]);

    const meta: PaginationMeta = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
    };

    return { data, meta };
  };

  getSample = async (id: number) => {
    const sample = await this.prisma.sample.findUnique({ where: { id } });

    if (!sample) {
      throw new ApiError("Sample not found", 404);
    }

    return sample;
  };

  createSample = async (body: CreateSampleDTO) => {
    return this.prisma.sample.create({
      data: { name: body.name.trim() },
    });
  };
}
