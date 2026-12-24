const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const validateRequest = require("../utils/validateRequest");
const {
  editableFields,
  populateRequest,
  getEditableData,
} = require("../service/requestService");

const notFound = (res) => {
  return res.status(404).json({
    success: false,
    message: "Request not found.",
  });
};

const invalidId = (res) => {
  return res.status(400).json({
    success: false,
    message: "Invalid request id.",
  });
};

const activeRequestFilter = {
  isDeleted: false,
  deletedAt: null,
};

const isValidRequestId = (id) => mongoose.isObjectIdOrHexString(id);

const conflict = (res, message) => {
  return res.status(409).json({
    success: false,
    message,
  });
};

const forbidden = (res) => {
  return res.status(403).json({
    success: false,
    message: "You do not have permission to perform this action.",
  });
};

const createRequest = async (req, res) => {
  try {
    const body = req.body || {};
    const data = {
      loanType: body.loanType,
      amount: body.amount,
      tenureMonths: body.tenureMonths,
      purpose: body.purpose,
    };

    const validation = validateRequest(data);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Please correct the request details.",
        errors: validation.errors,
      });
    }

    const request = await Request.create({
      ...data,
      user: req.user._id,
      status: "DRAFT",
    });

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(201).json({
      success: true,
      message: "Draft request created successfully.",
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create request.",
    });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await populateRequest(
      Request.find({
        user: req.user._id,
        ...activeRequestFilter,
      }).sort({ updatedAt: -1 })
    );

    return res.status(200).json({
      success: true,
      message: "Your requests retrieved successfully.",
      data: { requests, count: requests.length },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your requests.",
    });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const filter = {
      ...activeRequestFilter,
      status: { $in: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"] },
    };

    if (req.query.status) {
      const allowedStatuses = [
        "PENDING",
        "APPROVED",
        "REJECTED",
        "CANCELLED",
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid request status filter.",
        });
      }

      filter.status = req.query.status;
    }

    const requests = await populateRequest(
      Request.find(filter).sort({ updatedAt: -1 })
    );

    return res.status(200).json({
      success: true,
      message: "Requests retrieved successfully.",
      data: { requests, count: requests.length },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve requests.",
    });
  }
};

const getRequestById = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request) {
      return notFound(res);
    }

    const isAdmin = req.user.role === "ADMIN";
    const isOwner = request.user.toString() === req.user._id.toString();

    if (isAdmin && request.status === "DRAFT") {
      return notFound(res);
    }

    if (!isAdmin && !isOwner) {
      return forbidden(res);
    }

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(200).json({
      success: true,
      message: "Request retrieved successfully.",
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve request.",
    });
  }
};

const updateRequest = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request) {
      return notFound(res);
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return forbidden(res);
    }

    if (req.user.role !== "USER") {
      return forbidden(res);
    }

    if (request.status !== "DRAFT") {
      return conflict(res, "Only draft requests can be edited.");
    }

    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0 ||
      Object.keys(body).some((field) => !editableFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one valid request field to update.",
      });
    }

    const updates = getEditableData(req.body);
    const updatedData = {
      loanType: request.loanType,
      amount: request.amount,
      tenureMonths: request.tenureMonths,
      purpose: request.purpose,
      ...updates,
    };

    const validation = validateRequest(updatedData);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Please correct the request details.",
        errors: validation.errors,
      });
    }

    Object.assign(request, updates);
    await request.save();

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(200).json({
      success: true,
      message: "Draft request updated successfully.",
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update request.",
    });
  }
};

const submitRequest = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request) {
      return notFound(res);
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return forbidden(res);
    }

    if (req.user.role !== "USER") {
      return forbidden(res);
    }

    if (request.status !== "DRAFT") {
      return conflict(res, "Only draft requests can be submitted.");
    }

    request.status = "PENDING";
    request.submittedAt = new Date();
    await request.save();

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(200).json({
      success: true,
      message: "Request submitted successfully.",
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to submit request.",
    });
  }
};

const discardRequest = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request) {
      return notFound(res);
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return forbidden(res);
    }

    if (req.user.role !== "USER") {
      return forbidden(res);
    }

    if (request.status !== "DRAFT") {
      return conflict(res, "Only draft requests can be discarded.");
    }

    request.isDeleted = true;
    request.deletedAt = new Date();
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Draft request discarded successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to discard request.",
    });
  }
};

const cancelRequest = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request) {
      return notFound(res);
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return forbidden(res);
    }

    if (req.user.role !== "USER") {
      return forbidden(res);
    }

    if (request.status !== "PENDING") {
      return conflict(res, "Only pending requests can be cancelled.");
    }

    request.status = "CANCELLED";
    await request.save();

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(200).json({
      success: true,
      message: "Request cancelled successfully.",
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to cancel request.",
    });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    if (!isValidRequestId(req.params.id)) {
      return invalidId(res);
    }

    const request = await Request.findOne({
      _id: req.params.id,
      ...activeRequestFilter,
    });

    if (!request || request.status === "DRAFT") {
      return notFound(res);
    }

    if (request.status !== "PENDING") {
      return conflict(res, "Only pending requests can be reviewed.");
    }

    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    const { status, remarks = "" } = body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    const cleanRemarks =
      typeof remarks === "string" ? remarks.trim() : "";

    if (status === "REJECTED" && !cleanRemarks) {
      return res.status(400).json({
        success: false,
        message: "Remarks are required when rejecting a request.",
      });
    }

    if (cleanRemarks.length > 300) {
      return res.status(400).json({
        success: false,
        message: "Remarks cannot exceed 300 characters.",
      });
    }

    request.status = status;
    request.remarks = cleanRemarks;
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    await request.save();

    const populated = await populateRequest(
      Request.findById(request._id)
    );

    return res.status(200).json({
      success: true,
      message: `Request ${status.toLowerCase()} successfully.`,
      data: { request: populated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update request status.",
    });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  updateRequestStatus,
};