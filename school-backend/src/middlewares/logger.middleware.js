import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";
export default function requestLogger(req, res, next) {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
}
//# sourceMappingURL=logger.middleware.js.map