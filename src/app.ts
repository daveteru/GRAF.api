import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Express } from "express";
import { corsOptions } from "./config/cors.js";
import { loggerHttp } from "./lib/logger-http.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { AuthMiddleware } from "./middlewares/auth.middleware.js";
import { ValidationMiddleware } from "./middlewares/validation.middleware.js";
import { AuthController } from "./modules/auth/auth.controller.js";
import { AuthRouter } from "./modules/auth/auth.router.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { AboutUsController } from "./modules/aboutus/aboutus.controller.js";
import { AboutUsRouter } from "./modules/aboutus/aboutus.router.js";
import { AboutUsService } from "./modules/aboutus/aboutus.service.js";
import { AuthorController } from "./modules/author/author.controller.js";
import { AuthorRouter } from "./modules/author/author.router.js";
import { AuthorService } from "./modules/author/author.service.js";
import { BlogController } from "./modules/blog/blog.controller.js";
import { BlogRouter } from "./modules/blog/blog.router.js";
import { BlogService } from "./modules/blog/blog.service.js";
import { ContactUsController } from "./modules/contactus/contactus.controller.js";
import { ContactUsRouter } from "./modules/contactus/contactus.router.js";
import { ContactUsService } from "./modules/contactus/contactus.service.js";
import { HomepageController } from "./modules/homepage/homepage.controller.js";
import { HomepageRouter } from "./modules/homepage/homepage.router.js";
import { HomepageService } from "./modules/homepage/homepage.service.js";
import { LocationController } from "./modules/location/location.controller.js";
import { LocationRouter } from "./modules/location/location.router.js";
import { LocationService } from "./modules/location/location.service.js";
import { PortfolioController } from "./modules/portfolio/portfolio.controller.js";
import { PortfolioRouter } from "./modules/portfolio/portfolio.router.js";
import { PortfolioService } from "./modules/portfolio/portfolio.service.js";
import { globalError, notFoundError } from "./utils/errors.js";

export class App {
  app: Express;
  constructor() {
    this.app = express();
    this.configure();
    this.registerModule();
    this.errors();
  }

  private configure() {
    // Behind a hosting proxy: take the client IP/protocol from X-Forwarded-*
    this.app.set("trust proxy", 1);
    this.app.get("/health", async (_req, res) => {
      try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: "ok" });
      } catch {
        res.status(503).json({ status: "db_unreachable" });
      }
    });

    this.app.use(cors(corsOptions));
    this.app.use(cookieParser());
    this.app.use(loggerHttp);
    this.app.use(express.json());
  }

  private registerModule() {
    //service
    const authService = new AuthService(prisma);
    const authorService = new AuthorService(prisma);
    const locationService = new LocationService(prisma);
    const homepageService = new HomepageService(prisma);
    const aboutUsService = new AboutUsService(prisma);
    const contactUsService = new ContactUsService(prisma);
    const blogService = new BlogService(prisma);
    const portfolioService = new PortfolioService(prisma);

    //controller
    const authController = new AuthController(authService);
    const authorController = new AuthorController(authorService);
    const locationController = new LocationController(locationService);
    const homepageController = new HomepageController(homepageService);
    const aboutUsController = new AboutUsController(aboutUsService);
    const contactUsController = new ContactUsController(contactUsService);
    const blogController = new BlogController(blogService);
    const portfolioController = new PortfolioController(portfolioService);

    // middlewares
    const authMiddleware = new AuthMiddleware();
    const validationMiddleware = new ValidationMiddleware();

    //router
    // Every module's create/update/delete routes require verifyToken; reads
    // are public.
    const authRouter = new AuthRouter(
      authController,
      authMiddleware,
      validationMiddleware,
    );
    const authorRouter = new AuthorRouter(
      authorController,
      authMiddleware,
      validationMiddleware,
    );
    const locationRouter = new LocationRouter(
      locationController,
      authMiddleware,
      validationMiddleware,
    );
    const homepageRouter = new HomepageRouter(
      homepageController,
      authMiddleware,
      validationMiddleware,
    );
    const aboutUsRouter = new AboutUsRouter(
      aboutUsController,
      authMiddleware,
      validationMiddleware,
    );
    const contactUsRouter = new ContactUsRouter(
      contactUsController,
      authMiddleware,
      validationMiddleware,
    );
    const blogRouter = new BlogRouter(
      blogController,
      authMiddleware,
      validationMiddleware,
    );
    const portfolioRouter = new PortfolioRouter(
      portfolioController,
      authMiddleware,
      validationMiddleware,
    );

    //entry points
    this.app.use("/auth", authRouter.getRouter());
    this.app.use("/author", authorRouter.getRouter());
    this.app.use("/location", locationRouter.getRouter());
    this.app.use("/homepage", homepageRouter.getRouter());
    this.app.use("/aboutus", aboutUsRouter.getRouter());
    this.app.use("/contactus", contactUsRouter.getRouter());
    this.app.use("/blog", blogRouter.getRouter());
    this.app.use("/portfolio", portfolioRouter.getRouter());
  }

  private errors() {
    this.app.use(notFoundError);
    this.app.use(globalError);
  }

  start() {
    const port = Number(process.env.PORT) || 8888;
    const server = this.app.listen(port, "0.0.0.0", (error?: Error) => {
      // Express 5 also calls this when listening fails, e.g. port in use.
      if (error) {
        logger.error(`Could not listen on port ${port}: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      logger.info(`GRAF API listening on port ${port}`);
    });

    // On redeploy the platform sends SIGTERM: stop taking new connections,
    // let in-flight requests finish, then release DB connections.
    const shutdown = (signal: string) => {
      logger.info(`${signal} received, shutting down`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.once("SIGTERM", () => shutdown("SIGTERM"));
    process.once("SIGINT", () => shutdown("SIGINT"));
  }
}

export const application = new App();

// Vercel's Express runtime requires the Express instance as the default export
export default application.app;
