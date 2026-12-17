"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = __importDefault(require("./app"));
const db_1 = __importDefault(require("./config/db"));
const PORT = Number(process.env.PORT || 3000);
async function startServer() {
    try {
        // Verify that MySQL is reachable before starting.
        await db_1.default.query("SELECT 1");
        app_1.default.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
            console.log("MySQL connected successfully");
        });
    }
    catch (error) {
        console.error("Failed to start the application:", error);
        process.exit(1);
    }
}
void startServer();
