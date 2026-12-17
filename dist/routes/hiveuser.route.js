"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const hiveuser_controller_js_1 = require("../controllers/hiveuser.controller.js");
const asyncHandler_js_1 = require("../middleware/asyncHandler.js");
const router = (0, express_1.Router)();
router.get("/details", (0, asyncHandler_js_1.asyncHandler)(hiveuser_controller_js_1.getDomains));
exports.default = router;
