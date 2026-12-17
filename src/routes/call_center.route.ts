import { Router } from "express";
import {
  callCenterGreetingController,
  createCallCenterQueueController,
  deleteCallCenter,
  getCallCenters,
  toggleCallCenterStatus,
} from "../controllers/call_center.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("queue"));

router.post("/create", asyncHandler(createCallCenterQueueController));
router.get("/listgreetings", asyncHandler(callCenterGreetingController));
router.get("/list", asyncHandler(getCallCenters));
router.patch("/toggle", asyncHandler(toggleCallCenterStatus));
router.delete("/delete", asyncHandler(deleteCallCenter));

export default router;
