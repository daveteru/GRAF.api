import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { BlogController } from "./blog.controller.js";
import {
  CreateBlogContentDTO,
  CreateBlogDTO,
  UpdateBlogContentDTO,
  UpdateBlogDTO,
} from "./blog.dto.js";

export class BlogRouter {
  router: Router;

  constructor(
    private blogController: BlogController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    // ---- blog ----
    // "/slug/:slug" is registered before "/:blogId" so it isn't swallowed.
    this.router.get("/", this.blogController.getBlogs);
    this.router.get("/slug/:slug", this.blogController.getBlogBySlug);
    this.router.get("/:blogId", this.blogController.getBlog);

    this.router.post(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateBlogDTO),
      this.blogController.createBlog,
    );

    this.router.patch(
      "/:blogId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateBlogDTO),
      this.blogController.updateBlog,
    );

    this.router.delete(
      "/:blogId",
      this.authMiddleware.verifyToken,
      this.blogController.deleteBlog,
    );

    // ---- blog content ----
    // Created/listed under their blog; edited/deleted by their own id.
    this.router.get("/:blogId/content", this.blogController.getContents);

    this.router.post(
      "/:blogId/content",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreateBlogContentDTO),
      this.blogController.createContent,
    );

    this.router.patch(
      "/content/:contentId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdateBlogContentDTO),
      this.blogController.updateContent,
    );

    this.router.delete(
      "/content/:contentId",
      this.authMiddleware.verifyToken,
      this.blogController.deleteContent,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
