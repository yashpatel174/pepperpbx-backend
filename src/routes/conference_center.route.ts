import { Router } from "express";
import {
  createConferenceCenter,
  deleteConferenceCenter,
  getConferenceCenterDetails,
  getConferenceCenters,
  getGreetingOptions,
  updateConferenceCenter,
  updateConferenceCenterStatus,
} from "../controllers/conference_center.controller";
import { asyncHandler } from "../middlewares/asyncHandler";
import { setErrorModule } from "../middlewares/errorContext.middleware";

const router = Router();

router.use(setErrorModule("conferenceCenter"));

router.get("/listGreetings", asyncHandler(getGreetingOptions));
router.post("/create", asyncHandler(createConferenceCenter));
router.get("/list", asyncHandler(getConferenceCenters));
router.get(
  "/details/:conference_center_uuid",
  asyncHandler(getConferenceCenterDetails),
);
router.patch("/update/:uuid", asyncHandler(updateConferenceCenter));
router.patch("/toggle", asyncHandler(updateConferenceCenterStatus));
router.delete("/delete", asyncHandler(deleteConferenceCenter));

export default router;
