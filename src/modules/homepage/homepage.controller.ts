import { Request, Response } from "express";
import { ApiError } from "../../utils/api-error.js";
import { parsePagination } from "../../utils/pagination.js";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { HomepageService } from "./homepage.service.js";

export class HomepageController {
  constructor(private homepageService: HomepageService) {}

  // ###########################################################################
  // homepage
  // ###########################################################################

  getHomepages = async (req: Request, res: Response) => {
    const { page, limit } = parsePagination(req.query);

    const result = await this.homepageService.getHomepages(page, limit);

    res.status(200).send(result);
  };

  getMainHomepage = async (_req: Request, res: Response) => {
    const result = await this.homepageService.getMainHomepage();

    res.status(200).send(result);
  };

  getHomepageBySlug = async (req: Request, res: Response) => {
    const slug = req.params.slug;

    if (typeof slug !== "string" || slug === "") {
      throw new ApiError("slug is required", 400);
    }

    const result = await this.homepageService.getHomepageBySlug(slug);

    res.status(200).send(result);
  };

  getHomepage = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.homepageId, "homepageId");

    const result = await this.homepageService.getHomepage(id);

    res.status(200).send(result);
  };

  createHomepage = async (req: Request, res: Response) => {
    const result = await this.homepageService.createHomepage(req.body);

    res.status(201).send(result);
  };

  updateHomepage = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.homepageId, "homepageId");

    const result = await this.homepageService.updateHomepage(id, req.body);

    res.status(200).send(result);
  };

  deleteHomepage = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.homepageId, "homepageId");

    const result = await this.homepageService.deleteHomepage(id);

    res.status(200).send(result);
  };

  // ###########################################################################
  // homepage gallery
  // ###########################################################################

  getGalleries = async (req: Request, res: Response) => {
    const homepageId = parseRequiredInt(req.params.homepageId, "homepageId");

    const result = await this.homepageService.getGalleries(homepageId);

    res.status(200).send(result);
  };

  createGallery = async (req: Request, res: Response) => {
    const homepageId = parseRequiredInt(req.params.homepageId, "homepageId");

    const result = await this.homepageService.createGallery(
      homepageId,
      req.body,
    );

    res.status(201).send(result);
  };

  updateGallery = async (req: Request, res: Response) => {
    const galleryId = parseRequiredInt(req.params.galleryId, "galleryId");

    const result = await this.homepageService.updateGallery(
      galleryId,
      req.body,
    );

    res.status(200).send(result);
  };

  deleteGallery = async (req: Request, res: Response) => {
    const galleryId = parseRequiredInt(req.params.galleryId, "galleryId");

    const result = await this.homepageService.deleteGallery(galleryId);

    res.status(200).send(result);
  };
}
