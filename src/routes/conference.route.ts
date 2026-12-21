import { Router } from "express";
import {
  conferenceDetailController,
  copyConferenceController,
  createConferenceController,
  deleteConferenceController,
  getConferencesController,
  updateConferenceController,
  updateConferenceStatus,
} from "../controllers/conference.controller";
import { asyncHandler } from "../middlewares/asyncHandler";
import { setErrorModule } from "../middlewares/errorContext.middleware";

const router = Router();

router.use(setErrorModule("conference"));

router.post("/create", asyncHandler(createConferenceController));
router.post("/copy", asyncHandler(copyConferenceController));
router.get("/list", asyncHandler(getConferencesController));
router.get("/details", asyncHandler(conferenceDetailController));
router.patch("/update", asyncHandler(updateConferenceController));
router.patch("/toggle", asyncHandler(updateConferenceStatus));
router.delete("/delete", asyncHandler(deleteConferenceController));

export default router;
