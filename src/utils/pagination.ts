import { PaginationMeta } from "../lib/types.js";
import { parsePositiveIntOrDefault } from "./request-parser.js";

const DEFAULT_LIMIT = 10;
// A client asking for limit=100000 would otherwise pull the whole table.
const MAX_LIMIT = 100;

export const parsePagination = (query: { page?: unknown; limit?: unknown }) => {
  const page = parsePositiveIntOrDefault(query.page, 1);
  const limit = Math.min(
    parsePositiveIntOrDefault(query.limit, DEFAULT_LIMIT),
    MAX_LIMIT,
  );

  return { page, limit };
};

export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number,
): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
});
