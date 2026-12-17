import { Router } from "express";
import {
  copyDestination,
  createDestination,
  deleteDestination,
  getActionOptions,
  getDestinationDetails,
  getDestinations,
  toggleDestinationEnableStatus,
  updateDestination,
} from "../controllers/destination.controller.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import { setErrorModule } from "../middlewares/errorContext.middleware.js";

const router = Router();

router.use(setErrorModule("destination"));

router.get("/list/actions", getActionOptions);
router.post("/create", asyncHandler(createDestination));
router.get("/list", asyncHandler(getDestinations));
router.get("/details/:destination_uuid", asyncHandler(getDestinationDetails));
router.patch("/copy", asyncHandler(copyDestination));
router.patch(
  "/toggle/:destinationUuid",
  asyncHandler(toggleDestinationEnableStatus),
);
router.patch("/update/:destination_uuid", asyncHandler(updateDestination));
router.delete("/delete", asyncHandler(deleteDestination));

export default router;
