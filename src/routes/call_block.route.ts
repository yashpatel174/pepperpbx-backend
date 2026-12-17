import { Router } from "express";
import {
  copyCallBlock,
  createCallBlock,
  deleteCallBlock,
  getCallblockDetails,
  getCallBlocks,
  toggleCallblockStatus,
  updateCallBlock,
} from "../controllers/call_block.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("callBlock"));

router.post("/create", asyncHandler(createCallBlock));
router.get("/list", asyncHandler(getCallBlocks));
router.get("/details", asyncHandler(getCallblockDetails));
router.post("/copy", asyncHandler(copyCallBlock));
router.patch("/toggle", asyncHandler(toggleCallblockStatus));
router.patch("/update/:callBlockUuid", asyncHandler(updateCallBlock));
router.delete("/delete", asyncHandler(deleteCallBlock));

export default router;
