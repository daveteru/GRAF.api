import { Request, Response } from "express";
import { parsePagination } from "../../utils/pagination.js";
import { parseRequiredInt } from "../../utils/request-parser.js";
import { LocationService } from "./location.service.js";

export class LocationController {
  constructor(private locationService: LocationService) {}

  getLocations = async (req: Request, res: Response) => {
    const { page, limit } = parsePagination(req.query);

    const result = await this.locationService.getLocations(page, limit);

    res.status(200).send(result);
  };

  getLocation = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.locationId, "locationId");

    const result = await this.locationService.getLocation(id);

    res.status(200).send(result);
  };

  createLocation = async (req: Request, res: Response) => {
    const result = await this.locationService.createLocation(req.body);

    res.status(201).send(result);
  };

  updateLocation = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.locationId, "locationId");

    const result = await this.locationService.updateLocation(id, req.body);

    res.status(200).send(result);
  };

  deleteLocation = async (req: Request, res: Response) => {
    const id = parseRequiredInt(req.params.locationId, "locationId");

    const result = await this.locationService.deleteLocation(id);

    res.status(200).send(result);
  };
}
