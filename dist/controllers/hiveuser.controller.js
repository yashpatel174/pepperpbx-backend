"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDomains = void 0;
const hiveuser_service_1 = require("../services/hiveuser.service");
const getDomains = async (_req, res) => {
    const domains = await (0, hiveuser_service_1.getDomainsService)();
    res.status(200).json({
        success: true,
        message: "Domains fetched successfully",
        domainOptions: domains,
    });
};
exports.getDomains = getDomains;
