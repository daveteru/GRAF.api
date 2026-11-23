import { Request, Response } from "express";
import {
  parsePositiveIntOrDefault,
  parseRequiredInt,
} from "../../utils/request-parser.js";
import { SampleService } from "./sample.service.js";

export class SampleController {
  constructor(private sampleService: SampleService) {}

  getSamples = async (req: Request, res: Response) => {
    const page = parsePositiveIntOrDefault(req.query.page, 1);
    const limit = parsePositiveIntOrDefault(req.query.limit, 10);

    const result = await this.sampleService.getSamples(page, limit);

    res.status(200).send(result);
  };

  getSample = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.id, "sample id");

    const result = await this.sampleService.getSample(id);

    res.status(200).send(result);
  };

  createSample = async (req: Request, res: Response) => {
    const result = await this.sampleService.createSample(req.body);

    res.status(201).send(result);
  };
}
