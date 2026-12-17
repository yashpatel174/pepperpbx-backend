"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleError = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    isOperational;
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace?.(this, this.constructor);
    }
}
exports.AppError = AppError;
const handleError = (res, error) => {
    // Handle MySQL duplicate entry errors.
    if (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            success: false,
            message: "Extension already exists under this user context",
        });
    }
    // Handle custom application errors.
    if (error instanceof Error) {
        const message = error.message;
        if (message === "Extension already exists under this user context") {
            return res.status(409).json({
                success: false,
                message,
            });
        }
        if (message === "Extension not found") {
            return res.status(404).json({
                success: false,
                message,
            });
        }
        // Validation errors.
        const validationErrors = [
            "Extension UUID is required",
            "Valid payload is required",
            "Extension is required",
            "User context is required",
            "Account code is required",
        ];
        if (validationErrors.includes(message) ||
            message.startsWith("Invalid fields:")) {
            return res.status(400).json({
                success: false,
                message,
            });
        }
        // Return other application errors.
        return res.status(500).json({
            success: false,
            message,
        });
    }
    // Handle unexpected errors.
    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
exports.handleError = handleError;
