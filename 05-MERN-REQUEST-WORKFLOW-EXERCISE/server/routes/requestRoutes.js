const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  updateRequestStatus,
} = require("../controller/requestController");

router.use(protect);

// USER routes
router.post("/", authorizeRoles("USER"), createRequest);
router.get("/my", authorizeRoles("USER"), getMyRequests);

// ADMIN list route
router.get("/", authorizeRoles("ADMIN"), getAllRequests);

// Individual request routes
router.get("/:id", getRequestById);

router.patch(
  "/:id",
  authorizeRoles("USER"),
  updateRequest
);

router.patch(
  "/:id/submit",
  authorizeRoles("USER"),
  submitRequest
);

router.delete(
  "/:id",
  authorizeRoles("USER"),
  discardRequest
);

router.patch(
  "/:id/cancel",
  authorizeRoles("USER"),
  cancelRequest
);

router.patch(
  "/:id/status",
  authorizeRoles("ADMIN"),
  updateRequestStatus
);

module.exports = router;