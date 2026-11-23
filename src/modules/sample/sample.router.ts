import { Router } from "express";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { SampleController } from "./sample.controller.js";
import { CreateSampleDTO } from "./sample.dto.js";

export class SampleRouter {
  router: Router;

  constructor(
    private sampleController: SampleController,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    this.router.get("/", this.sampleController.getSamples);
    this.router.get("/:id", this.sampleController.getSample);
    this.router.post(
      "/",
      this.validationMiddleware.validateBody(CreateSampleDTO),
      this.sampleController.createSample,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
