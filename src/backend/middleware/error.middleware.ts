import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";

export function errorMiddleware(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
    // Log error for debugging
    console.error(`[${error.name}] ${error.message}`);

    if (error.redirectUrl) {
      res.cookie("FLASH_MESSAGE", error.message, { maxAge: 5000 });
      res.redirect(error.redirectUrl);
    } else {
      res.status(error.statusCode).json({ error: error.message });
    }
  } else {
    console.error("[Unexpected Error]", error);
    res.status(500).json({ error: "An unexpected error occurred" });
  }
}
