import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AccessTokenPayload } from "../lib/types.js";
import { ApiError } from "../utils/api-error.js";

export class AuthMiddleware {
  // Reads the access token from the `Authorization: Bearer …` header, falling
  // back to the httpOnly `accessToken` cookie. On success the payload is set
  // on res.locals.user; otherwise the request is rejected with 401.
  verifyToken = (req: Request, res: Response, next: NextFunction) => {
    const token =
      req.headers.authorization?.split(" ")[1] ?? req.cookies?.accessToken;

    if (!token) {
      throw new ApiError("No Token Provided , Unauthorized Access", 401);
    }

    try {
      const payload = jwt.verify(
        token,
        process.env.JWT_SECRET!,
      ) as AccessTokenPayload;

      if (!payload.pubId) {
        return next(new ApiError("Token invalid", 401));
      }

      res.locals.user = payload;
      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return next(new ApiError("Token expired", 401));
      }

      return next(new ApiError("Token invalid", 401));
    }
  };
}
