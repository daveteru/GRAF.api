import { Router } from "express";
import { AuthMiddleware } from "../../middlewares/auth.middleware.js";
import { ValidationMiddleware } from "../../middlewares/validation.middleware.js";
import { AuthController } from "./auth.controller.js";
import { LoginDTO } from "./auth.dto.js";

export class AuthRouter {
  router: Router;

  constructor(
    private authController: AuthController,
    private authMiddleware: AuthMiddleware,
    private validationMiddleware: ValidationMiddleware,
  ) {
    this.router = Router();
    this.initRoutes();
  }

  private initRoutes = () => {
    this.router.post(
      "/login",
      this.validationMiddleware.validateBody(LoginDTO),
      this.authController.login,
    );

    // Reads the refreshToken cookie; no access token needed (it's the thing
    // being renewed).
    this.router.post("/refresh", this.authController.refresh);

    this.router.post(
      "/logout",
      this.authMiddleware.verifyToken,
      this.authController.logout,
    );

    this.router.get(
      "/checkauth",
      this.authMiddleware.verifyToken,
      this.authController.checkauth,
    );
  };

  getRouter = () => {
    return this.router;
  };
}
