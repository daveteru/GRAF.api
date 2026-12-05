import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { ContactUsController } from "./contactus.controller.js";
import { SaveContactUsDTO } from "./contactus.dto.js";

// Contact us is a single record, so there are no ids in these paths.
export class ContactUsRouter {
  router: Router;

  constructor(
    private contactUsController: ContactUsController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    this.router.get("/", this.contactUsController.getContactUs);

    // PUT, not POST/PATCH: the body is the whole section and replaces
    // whatever is stored (or creates it the first time).
    this.router.put(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(SaveContactUsDTO),
      this.contactUsController.saveContactUs,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
