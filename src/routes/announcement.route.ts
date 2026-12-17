import { Router } from "express";
import {
  createAnnouncementController,
  deleteAnnouncement,
  getAnnouncement,
  getAnnouncements,
  getPlayActionOptions,
  toggleAnnouncementEnableStatus,
  updateAnnouncementController,
} from "../controllers/announcement.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("announcement"));

router.get("/executeActionOptions", asyncHandler(getPlayActionOptions));
router.post("/create", asyncHandler(createAnnouncementController));
router.get("/list", asyncHandler(getAnnouncements));
router.get("/details/:phrase_uuid", asyncHandler(getAnnouncement));
router.patch("/toggle", asyncHandler(toggleAnnouncementEnableStatus));
router.patch(
  "/update/:announcement_uuid",
  asyncHandler(updateAnnouncementController),
);
router.delete("/delete", asyncHandler(deleteAnnouncement));

export default router;
