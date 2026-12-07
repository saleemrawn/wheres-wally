import type { Request, Response, NextFunction } from "express";
import { Prisma } from "../../generated/prisma/client";
import type { ApiResponse } from "../lib/api-types";

const notFound = (_req: Request, res: Response<ApiResponse<never>>) => {
  res.status(404).json({ success: false, message: "Not found" });
};

const isBodyParseError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "type" in error &&
  error.type === "entity.parse.failed";

const isUniqueConstraintError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response<ApiResponse<never>>,
  _next: NextFunction,
) => {
  if (isBodyParseError(error)) {
    res.status(400).json({ success: false, message: "Malformed JSON body" });
    return;
  }

  if (isUniqueConstraintError(error)) {
    res.status(409).json({ success: false, message: "Resource already exists" });
    return;
  }

  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
};

export { notFound, errorHandler };
