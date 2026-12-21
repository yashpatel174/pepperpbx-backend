import express from "express";
import announcementRoutes from "./announcement.route";
import callBlockRoutes from "./call_block.route";
import callCenterRoutes from "./call_center.route";
import callCenterAgentRoutes from "./call_center_agent.route";
import destinationRoutes from "./destination.route";
import extensionRoutes from "./extension.route";
import gatewayRoutes from "./gateway.route";
import hiveUserRoutes from "./hiveuser.route";
import conferenceCenterRoutes from "./conference_center.route";
import conferenceRoutes from "./conference.route";

const app = express();

app.use("/extensions", extensionRoutes);
app.use("/gateways", gatewayRoutes);
app.use("/destinations", destinationRoutes);
app.use("/hiveuser", hiveUserRoutes);
app.use("/phrases", announcementRoutes);
app.use("/callblocks", callBlockRoutes);
app.use("/callCentersAgents", callCenterAgentRoutes);
app.use("/callCenters", callCenterRoutes);
app.use("/conference/center", conferenceCenterRoutes);
app.use("/conferences", conferenceRoutes);

export default app;
