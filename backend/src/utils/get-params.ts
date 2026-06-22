import type { Request } from "express";
import ApiError from "../types/AppError.js";

export function getParam(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== "string") {
    throw ApiError.fromCode("VALIDATION_FAILED", `Missing or invalid route parameter: ${name}`);
  }
  return value;
}