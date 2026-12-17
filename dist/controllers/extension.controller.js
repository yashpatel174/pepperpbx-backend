"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteExtension = exports.bulkExtensionStatus = exports.enableExtension = exports.updateExtension = exports.getExtension = exports.getExtensions = exports.copyExtension = exports.createExtension = void 0;
const extension_service_1 = require("../services/extension.service");
const columns_1 = require("../utils/columns");
const AppError_1 = require("../utils/AppError");
const createExtension = async (req, res) => {
    try {
        const payload = req.body;
        const { result, extensions } = await (0, extension_service_1.createExtensionService)(payload);
        return res.status(201).json({
            success: true,
            message: "Extensions created successfully",
            data: extensions,
            count: result.affectedRows,
            insertId: result.insertId,
        });
    }
    catch (error) {
        return (0, AppError_1.handleError)(res, error);
    }
};
exports.createExtension = createExtension;
const copyExtension = async (req, res) => {
    const { extension_uuid, new_extension } = req.body;
    const result = await (0, extension_service_1.getCopyExtensionService)(extension_uuid, new_extension);
    return res.status(201).json({
        success: true,
        message: "Extension copied successfully",
        data: result,
    });
};
exports.copyExtension = copyExtension;
const getExtensions = async (req, res) => {
    try {
        const requestedPage = Number(req.query.page ?? 1);
        const requestedPageSize = Number(req.query.pageSize ?? 10);
        const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
            ? requestedPage
            : 1;
        const pageSize = Number.isSafeInteger(requestedPageSize) && requestedPageSize > 0
            ? Math.min(requestedPageSize, 100)
            : 10;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const showAll = req.query.showAll === "true";
        const domain = typeof req.query.domain === "string" ? req.query.domain.trim() : "";
        const query = {
            page,
            pageSize,
            search,
            showAll,
            domain,
        };
        const result = await (0, extension_service_1.getExtensionsService)(query);
        return res.status(200).json({
            success: true,
            message: "Extensions fetched successfully",
            ...result,
        });
    }
    catch (error) {
        console.error("Get extensions error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch extensions",
        });
    }
};
exports.getExtensions = getExtensions;
const getExtension = async (req, res) => {
    try {
        const extension = await (0, extension_service_1.getExtensionService)(req.params.extension);
        if (!extension) {
            return res.status(404).json({
                success: false,
                message: "Extension not found",
            });
        }
        const data = {
            ...extension,
            call_screen_enabled: Boolean(Number(extension.call_screen_enabled)),
            force_ping: Boolean(Number(extension.force_ping)),
            directory_visible: Boolean(Number(extension.directory_visible)),
            directory_exten_visible: Boolean(Number(extension.directory_exten_visible)),
            voicemail_transcription_enabled: Boolean(Number(extension.voicemail_transcription_enabled)),
            voicemail_local_after_email: Boolean(Number(extension.voicemail_local_after_email)),
            voicemail_enabled: Boolean(Number(extension.voicemail_enabled)),
            enabled: Boolean(Number(extension.enabled)),
        };
        return res.status(200).json({
            success: true,
            message: "Extension fetched successfully",
            data: data,
        });
    }
    catch (error) {
        return (0, AppError_1.handleError)(res, error);
    }
};
exports.getExtension = getExtension;
const updateExtension = async (req, res) => {
    try {
        const { extension_uuid, updated } = req.body;
        if (!extension_uuid?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Extension UUID is required",
            });
        }
        if (!updated || typeof updated !== "object" || Array.isArray(updated)) {
            return res.status(400).json({
                success: false,
                message: "A valid update payload is required",
            });
        }
        const normalizedPayload = {};
        for (const column of columns_1.EXTENSION_COLUMNS) {
            if (column === "range" ||
                column === "user_context" ||
                !Object.prototype.hasOwnProperty.call(updated, column)) {
                continue;
            }
            const value = updated[column];
            if (value === undefined) {
                continue;
            }
            // The extension is editable but cannot be blank.
            const extensionValue = String(value ?? "").trim();
            if (column === "extension") {
                if (typeof value !== "string" || !extensionValue) {
                    return res.status(400).json({
                        success: false,
                        message: "Extension must be a non-empty string",
                    });
                }
                normalizedPayload.extension = String(value ?? "").trim();
                continue;
            }
            // Preserve explicit null values.
            if (value === null) {
                normalizedPayload[column] = null;
                continue;
            }
            // Clear blank strings on nullable fields.
            if (typeof value === "string" && !extensionValue) {
                normalizedPayload[column] = null;
                continue;
            }
            normalizedPayload[column] = value;
        }
        await (0, extension_service_1.updateExtensionService)(extension_uuid, normalizedPayload);
        // Always fetch using the immutable database key.
        const updatedExtension = await (0, extension_service_1.getExtensionService)(extension_uuid);
        if (!updatedExtension) {
            return res.status(404).json({
                success: false,
                message: "Extension not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Extension updated successfully",
            data: updatedExtension,
        });
    }
    catch (error) {
        return (0, AppError_1.handleError)(res, error);
    }
};
exports.updateExtension = updateExtension;
const enableExtension = async (req, res) => {
    try {
        const { extension_uuid } = req.params;
        const { enabled } = req.body;
        await (0, extension_service_1.updateExtensionStatus)(String(extension_uuid), enabled);
        res.status(200).json({
            success: true,
            message: `Extension ${enabled ? "enabled" : "disabled"} successfully`,
        });
    }
    catch (error) {
        return (0, AppError_1.handleError)(res, error);
    }
};
exports.enableExtension = enableExtension;
const bulkExtensionStatus = async (req, res) => {
    const result = await (0, extension_service_1.toggleBulkExtensionStatus)(req.body);
    return res.status(200).json({
        success: true,
        message: "Extension statuses updated successfully",
        data: result,
    });
};
exports.bulkExtensionStatus = bulkExtensionStatus;
const deleteExtension = async (req, res) => {
    try {
        const { extensionUuids } = req.body;
        if (!Array.isArray(extensionUuids) || extensionUuids.length === 0) {
            return res.status(400).json({
                success: false,
                message: "extensionUuids must be a non-empty array",
            });
        }
        const result = await (0, extension_service_1.deleteExtensionService)(extensionUuids);
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Extension not found",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Extension deleted successfully",
        });
    }
    catch (error) {
        return (0, AppError_1.handleError)(res, error);
    }
};
exports.deleteExtension = deleteExtension;
