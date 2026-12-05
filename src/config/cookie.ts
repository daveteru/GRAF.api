import { CookieOptions } from "express";

// In production the frontend and API live on different sites, so the cookies
// must be SameSite=None (which in turn requires Secure).
export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
};
