import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { PortfolioController } from "./portfolio.controller.js";
import {
  CreatePortfolioContentDTO,
  CreatePortfolioDTO,
  UpdatePortfolioContentDTO,
  UpdatePortfolioDTO,
} from "./portfolio.dto.js";

export class PortfolioRouter {
  router: Router;

  constructor(
    private portfolioController: PortfolioController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    // ---- portfolio ----
    this.router.get("/", this.portfolioController.getPortfolios);
    this.router.get("/:portfolioId", this.portfolioController.getPortfolio);

    this.router.post(
      "/",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreatePortfolioDTO),
      this.portfolioController.createPortfolio,
    );

    this.router.patch(
      "/:portfolioId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdatePortfolioDTO),
      this.portfolioController.updatePortfolio,
    );

    this.router.delete(
      "/:portfolioId",
      this.authMiddleware.verifyToken,
      this.portfolioController.deletePortfolio,
    );

    // ---- portfolio content ----
    // Created/listed under their portfolio; edited/deleted by their own id.
    this.router.get(
      "/:portfolioId/content",
      this.portfolioController.getContents,
    );

    this.router.post(
      "/:portfolioId/content",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(CreatePortfolioContentDTO),
      this.portfolioController.createContent,
    );

    this.router.patch(
      "/content/:contentId",
      this.authMiddleware.verifyToken,
      this.validationMiddleware.validateBody(UpdatePortfolioContentDTO),
      this.portfolioController.updateContent,
    );

    this.router.delete(
      "/content/:contentId",
      this.authMiddleware.verifyToken,
      this.portfolioController.deleteContent,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
