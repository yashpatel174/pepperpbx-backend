"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleGatewayEnableStatus = exports.toggleGatewayStatus = exports.updateGateway = exports.getGatewayDetails = exports.getGateways = exports.createGateway = void 0;
const gateway_service_1 = require("../services/gateway.service");
const gateway_validation_1 = require("../validation/gateway.validation");
const uuid_validation_1 = require("../validation/uuid.validation");
const createGateway = async (req, res) => {
    // Validate request body.
    const payload = (0, gateway_validation_1.validateCreateGateway)(req.body);
    // Create gateway.
    const gateway = await (0, gateway_service_1.createGatewayService)(payload);
    res.status(201).json({
        success: true,
        message: "Gateway created successfully",
        data: gateway,
    });
};
exports.createGateway = createGateway;
const getGateways = async (req, res) => {
    const filters = (0, gateway_validation_1.validateGatewayListQuery)(req.query);
    const result = await (0, gateway_service_1.getGatewaysService)(filters);
    res.status(200).json({
        success: true,
        message: result.gateways.length
            ? "Gateways retrieved successfully"
            : "No gateways found",
        data: result.gateways,
        ...result.pagination,
    });
};
exports.getGateways = getGateways;
const getGatewayDetails = async (req, res) => {
    // Validate UUID from route parameters.
    const gateway_uuid = (0, uuid_validation_1.validateGatewayUUID)(req.params.gateway_uuid);
    // Fetch gateway details.
    const gateway = await (0, gateway_service_1.getGatewayDetailsService)(gateway_uuid);
    res.status(200).json({
        success: true,
        message: "Gateway details retrieved successfully",
        data: gateway,
    });
};
exports.getGatewayDetails = getGatewayDetails;
const updateGateway = async (req, res) => {
    const gateway_uuid = (0, uuid_validation_1.validateGatewayUUID)(req.params.gateway_uuid);
    const payload = (0, gateway_validation_1.validateUpdateGateway)(req.body);
    const gateway = await (0, gateway_service_1.updateGatewayService)(gateway_uuid, payload);
    res.status(200).json({
        success: true,
        message: "Gateway updated successfully",
        data: gateway,
    });
};
exports.updateGateway = updateGateway;
const toggleGatewayStatus = async (req, res) => {
    const { gatewayUuids, action } = (0, gateway_validation_1.validateGatewayStatusToggle)(req.body);
    const result = await (0, gateway_service_1.toggleGatewayStatusService)(gatewayUuids, action);
    res.status(200).json({
        success: true,
        message: action === "start"
            ? "Gateways started successfully"
            : "Gateways stopped successfully",
        data: result,
    });
};
exports.toggleGatewayStatus = toggleGatewayStatus;
const toggleGatewayEnableStatus = async (req, res) => {
    const { gatewayUuids } = (0, gateway_validation_1.validateGatewayToggle)(req.body);
    const result = await (0, gateway_service_1.toggleGatewayEnableService)(gatewayUuids);
    res.status(200).json({
        success: true,
        message: "Gateway statuses toggled successfully",
        data: result,
    });
};
exports.toggleGatewayEnableStatus = toggleGatewayEnableStatus;
