
const express = require("express");

const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getAllRequests,
    getRequestById,
    updateRequest,
    cancelRequest,
    updateRequestStatus
} = require("../controller/requestController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// USER: Create a loan request
router.post(
    "/",
    protect,
    authorizeRoles("USER"),
    createRequest
);

// USER: Get own requests
// Keep this route before /:id
router.get(
    "/my",
    protect,
    authorizeRoles("USER"),
    getMyRequests
);

// ADMIN: Get all requests
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN"),
    getAllRequests
);

// ADMIN: Approve or reject a request
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("ADMIN"),
    updateRequestStatus
);

// USER: Cancel own request
router.patch(
    "/:id/cancel",
    protect,
    authorizeRoles("USER"),
    cancelRequest
);

// USER: Update own pending request
router.patch(
    "/:id",
    protect,
    authorizeRoles("USER"),
    updateRequest
);

// USER or ADMIN: Get one request
router.get(
    "/:id",
    protect,
    getRequestById
);

module.exports = router;
