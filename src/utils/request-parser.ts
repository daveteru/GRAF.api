import { ApiError } from "./api-error.js";

export const parseRequiredInt = (
  value: unknown,
  fieldName: string,
): number => {
  if (value === undefined || value === null || value === "") {
    throw new ApiError(`${fieldName} is required`, 400);
  }

  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    throw new ApiError(`${fieldName} must be a positive number`, 400);
  }

  return Math.floor(parsed);
};

export const parsePositiveIntOrDefault = (
  value: unknown,
  defaultValue: number,
): number => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return defaultValue;
  }

  return Math.floor(parsed);
};
