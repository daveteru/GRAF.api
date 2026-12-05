import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { HomepageController } from "./homepage.controller.js";
import {
  CreateHomepageDTO,
  CreateHomepageGalleryDTO,
  UpdateHomepageDTO,
  UpdateHomepageGalleryDTO,
} from "./homepage.dto.js";

export class HomepageRouter {
  router: Router;

  constructor(
    private homepageController: HomepageController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    // ---- homepage ----
    // "/main" and "/slug/:slug" are registered before "/:homepageId" so they
    // aren't swallowed by it.
    this.router.get("/", this.homepageController.getHomepages);
    this.router.get("/main", this.homepageController.getMainHomepage);
    this.router.get("/slug/:slug", this.homepageController.getHomepageBySlug);
    this.router.get("/:homepageId", this.homepageController.getHomepage);

    this.router.post(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateHomepageDTO),
      this.homepageController.createHomepage,
    );

    this.router.patch(
      "/:homepageId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateHomepageDTO),
      this.homepageController.updateHomepage,
    );

    this.router.delete(
      "/:homepageId",
      this.authMiddleware.verifyToken,
      this.homepageController.deleteHomepage,
    );

    // ---- homepage gallery ----
    // Created/listed under their homepage; edited/deleted by their own id.
    this.router.get(
      "/:homepageId/gallery",
      this.homepageController.getGalleries,
    );

    this.router.post(
      "/:homepageId/gallery",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateHomepageGalleryDTO),
      this.homepageController.createGallery,
    );

    this.router.patch(
      "/gallery/:galleryId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateHomepageGalleryDTO),
      this.homepageController.updateGallery,
    );

    this.router.delete(
      "/gallery/:galleryId",
      this.authMiddleware.verifyToken,
      this.homepageController.deleteGallery,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
