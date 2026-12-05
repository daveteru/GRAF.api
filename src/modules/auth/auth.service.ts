import { verify } from "argon2";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../../generated/prisma/client.js";
import { AccessTokenPayload, LoginPayload } from "../../lib/types.js";
import { ApiError } from "../../utils/api-error.js";
import { LoginDTO } from "./auth.dto.js";
import {
  ACCESS_TOKEN_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
  toJwtExpiresIn,
} from "./authConstants.js";

const signAccessToken = (user: { id: number; pubId: string }) =>
  jwt.sign({ id: user.id, pubId: user.pubId }, process.env.JWT_SECRET!, {
    expiresIn: toJwtExpiresIn(ACCESS_TOKEN_TTL_MS),
  });

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  login = async (body: LoginDTO) => {
    const user = await this.prisma.user.findFirst({
      where: { email: body.email.trim().toLowerCase(), deletedAt: null },
    });

    // Same message for "no such account" and "wrong password", so the
    // response doesn't reveal which emails have an account.
    if (!user || !user.password) {
      throw new ApiError("Invalid credentials", 400);
    }

    const isPassMatch = await verify(user.password, body.password);

    if (!isPassMatch) {
      throw new ApiError("Invalid credentials", 400);
    }

    const refreshTtl = REFRESH_TOKEN_TTL_MS(body.rememberMe);

    const accessToken = signAccessToken(user);
    const refreshToken = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET_REFRESH!,
      { expiresIn: toJwtExpiresIn(refreshTtl) },
    );

    // One refresh token per user: a new login replaces the previous one.
    const expiredAt = new Date(Date.now() + refreshTtl);
    await this.prisma.refreshToken.upsert({
      where: { userId: user.id },
      update: { token: refreshToken, expiredAt },
      create: { token: refreshToken, expiredAt, userId: user.id },
    });

    const loginPayload: LoginPayload = {
      id: user.pubId,
      email: user.email,
      fullName: user.fullName,
    };

    return { user: loginPayload, accessToken, refreshToken };
  };

  refresh = async (refreshToken?: string) => {
    if (!refreshToken) throw new ApiError("No refresh token", 400);

    const userToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!userToken || userToken.user.deletedAt) {
      throw new ApiError("Refresh token not found", 400);
    }
    if (userToken.expiredAt < new Date()) {
      throw new ApiError("Token has Expired", 400);
    }

    return { accessToken: signAccessToken(userToken.user) };
  };

  logout = async (userId: number) => {
    await this.prisma.refreshToken.deleteMany({ where: { userId } });
  };

  checkauth = async (userdata: AccessTokenPayload) => {
    const user = await this.prisma.user.findFirst({
      where: { id: userdata.id, deletedAt: null },
      select: { pubId: true, email: true, fullName: true },
    });

    if (!user) {
      throw new ApiError("No User is Found", 404);
    }

    // expose the public uuid as `id`, keep the numeric id server-side
    const payload: LoginPayload = {
      id: user.pubId,
      email: user.email,
      fullName: user.fullName,
    };

    return payload;
  };
}
