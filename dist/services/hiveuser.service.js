"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDomainsService = void 0;
const db_1 = __importDefault(require("../config/db"));
const AppError_1 = require("../utils/AppError");
const getDomainsService = async () => {
    try {
        const [domains] = await db_1.default.execute(`
        SELECT *
        FROM domains
        ORDER BY domain ASC
      `);
        return domains;
    }
    catch (error) {
        console.error("Get domains service error:", error);
        throw new AppError_1.AppError("Failed to fetch domains. Please try again later.", 500);
    }
};
exports.getDomainsService = getDomainsService;
