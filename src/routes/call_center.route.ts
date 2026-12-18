import { Router } from "express";
import {
  callCenterGreetingController,
  copyCallCenterQueue,
  createCallCenterQueueController,
  deleteCallCenter,
  getCallCenterQueueDetails,
  getCallCenters,
  toggleCallCenterStatus,
  updateCallCenterQueueController,
} from "../controllers/call_center.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("queue"));

router.post("/create", asyncHandler(createCallCenterQueueController));
router.post("/copy", asyncHandler(copyCallCenterQueue));
router.get("/listgreetings", asyncHandler(callCenterGreetingController));
router.get("/details", asyncHandler(getCallCenterQueueDetails));
router.get("/list", asyncHandler(getCallCenters));
router.patch("/update", asyncHandler(updateCallCenterQueueController));
router.patch("/toggle", asyncHandler(toggleCallCenterStatus));
router.delete("/delete", asyncHandler(deleteCallCenter));

export default router;
