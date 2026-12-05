// Helpers shared by the class-validator DTOs.

// Lowercase words joined by single hyphens, e.g. "bali-wedding-2026".
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MESSAGE =
  "slug may only contain lowercase letters, numbers and single hyphens";

// For PATCH DTOs: use `@ValidateIf(isPresent)` on NOT NULL columns instead of
// `@IsOptional()`. IsOptional also lets an explicit `null` through, which
// Prisma would then reject with a 500 rather than the client getting a 400.
// Nullable columns keep `@IsOptional()` so sending `null` clears them.
export const isPresent = (_: object, value: unknown) => value !== undefined;
