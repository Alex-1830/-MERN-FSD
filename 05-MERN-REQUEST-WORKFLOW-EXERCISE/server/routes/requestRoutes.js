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

router.patch("/:id", updateRequest);

router.patch("/:id/submit", submitRequest);

router.delete("/:id", discardRequest);

router.patch("/:id/cancel", cancelRequest);

router.patch(
  "/:id/status",
  authorizeRoles("ADMIN"),
  updateRequestStatus
);

module.exports = router;