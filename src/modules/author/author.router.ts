import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { AuthorController } from "./author.controller.js";
import { CreateAuthorDTO, UpdateAuthorDTO } from "./author.dto.js";

export class AuthorRouter {
  router: Router;

  constructor(
    private authorController: AuthorController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    this.router.get("/", this.authorController.getAuthors);

    this.router.get("/:authorId", this.authorController.getAuthor);

    this.router.post(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateAuthorDTO),
      this.authorController.createAuthor,
    );

    this.router.patch(
      "/:authorId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateAuthorDTO),
      this.authorController.updateAuthor,
    );

    this.router.delete(
      "/:authorId",
      this.authMiddleware.verifyToken,
      this.authorController.deleteAuthor,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
