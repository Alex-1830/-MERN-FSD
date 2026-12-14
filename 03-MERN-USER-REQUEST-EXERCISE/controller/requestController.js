
const requestService = require("../service/requestServices");

// Create a loan request
const createRequest = async (req, res, next) => {
    try {
        const request = await requestService.createRequest(
            req.user._id,
            req.body || {}
        );

        res.status(201).json({
            success: true,
            message: "Request created successfully",
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Get logged-in user's requests
const getMyRequests = async (req, res, next) => {
    try {
        const requests = await requestService.getMyRequests(req.user._id);

        res.status(200).json({
            success: true,
            message: "Requests fetched successfully",
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Get all requests
const getAllRequests = async (req, res, next) => {
    try {
        const requests = await requestService.getAllRequests();

        res.status(200).json({
            success: true,
            message: "Requests fetched successfully",
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// Get one request (owner or ADMIN)
const getRequestById = async (req, res, next) => {
    try {
        const request = await requestService.getRequestById(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            message: "Request fetched successfully",
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Update own pending request
const updateRequest = async (req, res, next) => {
    try {
        const request = await requestService.updateRequest(
            req.params.id,
            req.user,
            req.body || {}
        );

        res.status(200).json({
            success: true,
            message: "Request updated successfully",
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Cancel own pending request
const cancelRequest = async (req, res, next) => {
    try {
        const request = await requestService.cancelRequest(
            req.params.id,
            req.user
        );

        res.status(200).json({
            success: true,
            message: "Request cancelled successfully",
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Approve or reject a request
const updateRequestStatus = async (req, res, next) => {
    try {
        const { status, remarks } = req.body || {};

        const request = await requestService.updateRequestStatus(
            req.params.id,
            req.user._id,
            status,
            remarks
        );

        res.status(200).json({
            success: true,
            message: status === "APPROVED"
                ? "Request approved successfully"
                : "Request rejected successfully",
            data: request
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createRequest,
    getMyRequests,
    getAllRequests,
    getRequestById,
    updateRequest,
    cancelRequest,
    updateRequestStatus
};
