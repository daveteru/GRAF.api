import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { LocationController } from "./location.controller.js";
import { CreateLocationDTO, UpdateLocationDTO } from "./location.dto.js";

export class LocationRouter {
  router: Router;

  constructor(
    private locationController: LocationController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    this.router.get("/", this.locationController.getLocations);

    this.router.get("/:locationId", this.locationController.getLocation);

    this.router.post(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateLocationDTO),
      this.locationController.createLocation,
    );

    this.router.patch(
      "/:locationId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateLocationDTO),
      this.locationController.updateLocation,
    );

    this.router.delete(
      "/:locationId",
      this.authMiddleware.verifyToken,
      this.locationController.deleteLocation,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
