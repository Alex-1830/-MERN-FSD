
const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

// Validate MongoDB request ID
const validateRequestId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error("Invalid request id");
        error.statusCode = 400;
        throw error;
    }
};

// Check whether request is still pending
const checkPending = (request) => {
    if (request.status !== "PENDING") {
        const error = new Error(
            `Request is already ${request.status} and cannot be changed`
        );
        error.statusCode = 409;
        throw error;
    }
};

// Create a new loan request
const createRequest = async (userId, requestData) => {
    const { loanType, amount, tenureMonths, purpose } = requestData;

    const request = new Request({
        user: userId,
        loanType,
        amount,
        tenureMonths,
        purpose
    });

    await request.save();
    return request;
};

// Get requests belonging to logged-in USER
const getMyRequests = async (userId) => {
    return await Request.find({ user: userId })
        .populate("reviewedBy", "name email")
        .sort({ createdAt: -1 });
};

// ADMIN: Get all loan requests
const getAllRequests = async () => {
    return await Request.find()
        .populate("user", "name email role")
        .populate("reviewedBy", "name email")
        .sort({ createdAt: -1 });
};

// Get one request by ID
const getRequestById = async (id, currentUser) => {
    validateRequestId(id);

    const request = await Request.findById(id)
        .populate("user", "name email role")
        .populate("reviewedBy", "name email");

    if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
    }

    if (
        currentUser.role !== "ADMIN" &&
        request.user._id.toString() !== currentUser._id.toString()
    ) {
        const error = new Error(
            "Access denied: you can only access your own requests"
        );
        error.statusCode = 403;
        throw error;
    }

    return request;
};

// Update a pending request
const updateRequest = async (id, currentUser, updateData) => {
    validateRequestId(id);

    const allowedFields = [
        "loanType",
        "amount",
        "tenureMonths",
        "purpose"
    ];

    if (
        !updateData ||
        typeof updateData !== "object" ||
        Array.isArray(updateData) ||
        Object.keys(updateData).length === 0
    ) {
        const error = new Error("No fields provided to update");
        error.statusCode = 400;
        throw error;
    }

    const invalidFields = Object.keys(updateData).filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        const error = new Error(
            "Only loanType, amount, tenureMonths and purpose can be edited"
        );
        error.statusCode = 400;
        throw error;
    }

    const request = await Request.findById(id);

    if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
    }

    if (request.user.toString() !== currentUser._id.toString()) {
        const error = new Error(
            "Access denied: only the owner can edit or cancel this request"
        );
        error.statusCode = 403;
        throw error;
    }

    checkPending(request);

    Object.keys(updateData).forEach(field => {
        request[field] = updateData[field];
    });

    await request.save();
    return request;
};

// Cancel a pending request
const cancelRequest = async (id, currentUser) => {
    validateRequestId(id);

    const request = await Request.findById(id);

    if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
    }

    if (request.user.toString() !== currentUser._id.toString()) {
        const error = new Error(
            "Access denied: only the owner can edit or cancel this request"
        );
        error.statusCode = 403;
        throw error;
    }

    checkPending(request);

    request.status = "CANCELLED";
    await request.save();

    return request;
};

// ADMIN: Approve or reject a pending request
const updateRequestStatus = async (id, adminId, status, remarks) => {
    validateRequestId(id);

    if (!["APPROVED", "REJECTED"].includes(status)) {
        const error = new Error(
            "Status must be APPROVED or REJECTED"
        );
        error.statusCode = 400;
        throw error;
    }

    if (
        status === "REJECTED" &&
        (!remarks || !remarks.trim())
    ) {
        const error = new Error(
            "Remarks are required when rejecting a request"
        );
        error.statusCode = 400;
        throw error;
    }

    const request = await Request.findById(id);

    if (!request) {
        const error = new Error("Request not found");
        error.statusCode = 404;
        throw error;
    }

    checkPending(request);

    request.status = status;
    request.reviewedBy = adminId;
    request.reviewedAt = new Date();
    request.remarks = remarks || "";

    await request.save();

    return request;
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
