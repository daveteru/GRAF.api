import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Express } from "express";
import { corsOptions } from "./config/cors.js";
import { loggerHttp } from "./lib/logger-http.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { ValidationMiddleware } from "./middlewares/validation.middleware.js";
import { SampleController } from "./modules/sample/sample.controller.js";
import { SampleRouter } from "./modules/sample/sample.router.js";
import { SampleService } from "./modules/sample/sample.service.js";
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
    const sampleService = new SampleService(prisma);

    //controller
    const sampleController = new SampleController(sampleService);

    // middlewares
    const validationMiddleware = new ValidationMiddleware();

    //router
    const sampleRouter = new SampleRouter(
      sampleController,
      validationMiddleware,
    );

    //entry points
    this.app.use("/sample", sampleRouter.getRouter());
  }

  private errors() {
    this.app.use(notFoundError);
    this.app.use(globalError);
  }

  start() {
    const port = Number(process.env.PORT) || 8888;
    const server = this.app.listen(port, "0.0.0.0", () => {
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
