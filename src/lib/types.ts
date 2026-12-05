// Shared types used across modules.

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
};

// #############################################################################
// auth
// #############################################################################

// Payload of the access token JWT; set on res.locals.user by verifyToken.
export type AccessTokenPayload = {
  id: number;
  pubId: string;
  iat: number;
  exp: number;
};

// Shape of `user` sent to the client on auth responses.
// id is the public uuid (user.pubId) — the numeric DB id never leaves the server.
export type LoginPayload = {
  id: string;
  email: string;
  fullName: string;
};
