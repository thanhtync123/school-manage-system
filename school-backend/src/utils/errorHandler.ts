import { Request, Response, NextFunction } from "express";
import logger from "./logger";

// Middleware xử lý lỗi toàn hệ thống
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  // Ghi log lỗi
  logger.error(`[${req.method}] ${req.url} - ${message}`);

  return res.status(status).json({
    success: false,
    error: message,
  });
}
