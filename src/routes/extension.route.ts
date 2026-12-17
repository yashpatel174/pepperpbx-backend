import { Router } from "express";
import {
  bulkExtensionStatus,
  copyExtension,
  createExtension,
  deleteExtension,
  enableExtension,
  getExtension,
  getExtensions,
  updateExtension,
} from "../controllers/extension.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("extensions"));

router.post("/create", asyncHandler(createExtension));
router.post("/copy", asyncHandler(copyExtension));
router.get("/", asyncHandler(getExtensions));
router.patch("/toggle", asyncHandler(bulkExtensionStatus));
router.get("/:extension", asyncHandler(getExtension));
router.patch("/update", asyncHandler(updateExtension));
router.patch("/update/:extension_uuid", asyncHandler(enableExtension));
router.delete("/delete", asyncHandler(deleteExtension));

export default router;
