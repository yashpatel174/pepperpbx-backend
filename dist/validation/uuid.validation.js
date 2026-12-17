"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateGatewayUUID = exports.UUID_REGEX = void 0;
const AppError_1 = require("../utils/AppError");
exports.UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validateGatewayUUID = (gateway_uuid) => {
    if (typeof gateway_uuid !== "string" || !exports.UUID_REGEX.test(gateway_uuid)) {
        throw new AppError_1.AppError("Valid Gateway UUID is required", 400);
    }
    return gateway_uuid;
};
exports.validateGatewayUUID = validateGatewayUUID;
