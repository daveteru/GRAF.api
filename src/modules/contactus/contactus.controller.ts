import { Request, Response } from "express";
import { ContactUsService } from "./contactus.service.js";

export class ContactUsController {
  constructor(private contactUsService: ContactUsService) {}

  getContactUs = async (_req: Request, res: Response) => {
    const result = await this.contactUsService.getContactUs();

    res.status(200).send(result);
  };

  saveContactUs = async (req: Request, res: Response) => {
    const result = await this.contactUsService.saveContactUs(req.body);

    res.status(200).send(result);
  };
}
