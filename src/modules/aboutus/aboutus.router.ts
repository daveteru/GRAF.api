import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { AboutUsController } from "./aboutus.controller.js";
import {
  CreateAboutUsImageDTO,
  SaveAboutUsDTO,
  UpdateAboutUsImageDTO,
} from "./aboutus.dto.js";

// About us is a single record, so its own routes carry no id. Its additional
// images can be many, so they keep per-image routes.
export class AboutUsRouter {
  router: Router;

  constructor(
    private aboutUsController: AboutUsController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    // ---- about us ----
    this.router.get("/", this.aboutUsController.getAboutUs);

    // PUT, not POST/PATCH: the body is the whole section and replaces
    // whatever is stored (or creates it the first time).
    this.router.put(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(SaveAboutUsDTO),
      this.aboutUsController.saveAboutUs,
    );

    // ---- additional images ----
    this.router.get("/image", this.aboutUsController.getImages);

    this.router.post(
      "/image",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateAboutUsImageDTO),
      this.aboutUsController.createImage,
    );

    this.router.patch(
      "/image/:imageId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateAboutUsImageDTO),
      this.aboutUsController.updateImage,
    );

    this.router.delete(
      "/image/:imageId",
      this.authMiddleware.verifyToken,
      this.aboutUsController.deleteImage,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
