import { Request, Response } from "express";
import { cookieOptions } from "../../config/cookie.js";
import { AuthService } from "./auth.service.js";
import { ACCESS_TOKEN_TTL_MS, REFRESH_TOKEN_TTL_MS } from "./authConstants.js";

export class AuthController {
  constructor(private authService: AuthService) {}

  // Tokens go out as httpOnly cookies only — never in the JSON body — so
  // page scripts can't read them.
  login = async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken } = await this.authService.login(
      req.body,
    );

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_TTL_MS,
    });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_TTL_MS(req.body.rememberMe),
    });

    res.status(200).send({ user });
  };

  logout = async (_req: Request, res: Response) => {
    const userId = res.locals.user.id;

    await this.authService.logout(userId);

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    res.status(200).send({ message: "successfully logged out" });
  };

  refresh = async (req: Request, res: Response) => {
    const { accessToken } = await this.authService.refresh(
      req.cookies?.refreshToken,
    );

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_TTL_MS,
    });
    res.status(200).send({ message: "Access token has been refreshed" });
  };

  checkauth = async (_req: Request, res: Response) => {
    const result = await this.authService.checkauth(res.locals.user);

    res.status(200).send(result);
  };
}
