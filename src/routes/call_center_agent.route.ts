import { Router } from "express";
import {
  agentStatusController,
  bulkUpdateAgentStatus,
  createCallCenterAgent,
  deleteCallAgent,
  getAgentDetails,
  getCallCenterAgents,
  updateCallCenterAgent,
} from "../controllers/call_center_agent.controller";
import { asyncHandler } from "../middlewares/asyncHandler";
import { setErrorModule } from "../middlewares/errorContext.middleware";

const router = Router();

router.use(setErrorModule("callCenterAgent"));

router.post("/create", asyncHandler(createCallCenterAgent));
router.get("/list", asyncHandler(getCallCenterAgents));
router.get("/details", asyncHandler(getAgentDetails));
router.get("/listAgentStatus", asyncHandler(agentStatusController));
router.patch("/update", asyncHandler(updateCallCenterAgent));
router.patch("/setStatus", asyncHandler(bulkUpdateAgentStatus));
router.delete("/delete", asyncHandler(deleteCallAgent));

export default router;
