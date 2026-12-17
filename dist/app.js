"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const extension_route_1 = __importDefault(require("./routes/extension.route"));
const gateway_route_1 = __importDefault(require("./routes/gateway.route"));
const hiveuser_route_1 = __importDefault(require("./routes/hiveuser.route"));
const error_middleware_1 = require("./middleware/error.middleware");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/", (_req, res) => {
    res.json({
        message: "Express + TypeScript + MySQL API is running",
    });
});
app.use("/api/extensions", extension_route_1.default);
app.use("/api/gateways", gateway_route_1.default);
app.use("/api/hiveuser", hiveuser_route_1.default);
app.use(error_middleware_1.errorMiddleware);
exports.default = app;
