import { PrismaClient } from "../../generated/prisma/client.js";
import { ApiError } from "../../utils/api-error.js";
import { SaveContactUsDTO } from "./contactus.dto.js";

// Contact us is a single record, always stored under this id (see the
// ContactUs model in schema.prisma).
const CONTACT_US_ID = 1;

const contactUsSelect = {
  title: true,
  subtitle: true,
  imageUrl: true,
  body: true,
  createdAt: true,
  updatedAt: true,
} as const;

export class ContactUsService {
  constructor(private prisma: PrismaClient) {}

  getContactUs = async () => {
    const contactUs = await this.prisma.contactUs.findUnique({
      where: { id: CONTACT_US_ID },
      select: contactUsSelect,
    });

    if (!contactUs) {
      throw new ApiError("Contact us has not been set up yet", 404);
    }

    return contactUs;
  };

  // Creates the record the first time, overwrites it after that.
  saveContactUs = async (body: SaveContactUsDTO) => {
    const data = {
      title: body.title.trim(),
      subtitle: body.subtitle.trim(),
      imageUrl: body.imageUrl.trim(),
      body: body.body,
    };

    return this.prisma.contactUs.upsert({
      where: { id: CONTACT_US_ID },
      create: { id: CONTACT_US_ID, ...data },
      update: data,
      select: contactUsSelect,
    });
  };
}
