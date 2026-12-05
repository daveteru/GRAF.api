import { Request, Response } from "express";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { AboutUsService } from "./aboutus.service.js";

export class AboutUsController {
  constructor(private aboutUsService: AboutUsService) {}

  // ###########################################################################
  // about us
  // ###########################################################################

  getAboutUs = async (_req: Request, res: Response) => {
    const result = await this.aboutUsService.getAboutUs();

    res.status(200).send(result);
  };

  saveAboutUs = async (req: Request, res: Response) => {
    const result = await this.aboutUsService.saveAboutUs(req.body);

    res.status(200).send(result);
  };

  // ###########################################################################
  // about us additional images
  // ###########################################################################

  getImages = async (_req: Request, res: Response) => {
    const result = await this.aboutUsService.getImages();

    res.status(200).send(result);
  };

  createImage = async (req: Request, res: Response) => {
    const result = await this.aboutUsService.createImage(req.body);

    res.status(201).send(result);
  };

  updateImage = async (req: Request, res: Response) => {
    const imageId = parseRequiredInt(req.params.imageId, "imageId");

    const result = await this.aboutUsService.updateImage(imageId, req.body);

    res.status(200).send(result);
  };

  deleteImage = async (req: Request, res: Response) => {
    const imageId = parseRequiredInt(req.params.imageId, "imageId");

    const result = await this.aboutUsService.deleteImage(imageId);

    res.status(200).send(result);
  };
}
