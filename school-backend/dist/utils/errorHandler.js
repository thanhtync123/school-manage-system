"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const logger_1 = __importDefault(require("./logger"));
// Middleware xử lý lỗi toàn hệ thống
function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    const message = err.message || "Internal Server Error";
    // Ghi log lỗi
    logger_1.default.error(`[${req.method}] ${req.url} - ${message}`);
    return res.status(status).json({
        success: false,
        error: message,
    });
}
//# sourceMappingURL=errorHandler.js.map