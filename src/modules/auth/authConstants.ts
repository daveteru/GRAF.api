const minute = 60 * 1000;
const day = 24 * 60 * minute;

// Lifetimes in milliseconds — used for both the JWT `expiresIn` (converted to
// seconds) and the cookie `maxAge`, so the two can't drift apart.
export const ACCESS_TOKEN_TTL_MS = 15 * minute;
export const REFRESH_TOKEN_TTL_MS = (rememberMe = false) =>
  (rememberMe ? 60 : 1) * day;

export const toJwtExpiresIn = (ttlMs: number) => Math.floor(ttlMs / 1000);
