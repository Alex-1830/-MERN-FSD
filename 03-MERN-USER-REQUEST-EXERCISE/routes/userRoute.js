
const express = require("express");
const router = express.Router();

const {
    getUsers,
    getUser,
    getUserRequestsById,
    removeUser
} = require("../controller/userController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All user management routes are ADMIN only
router.get("/", protect, authorizeRoles("ADMIN"), getUsers);

router.get("/:id/requests", protect, authorizeRoles("ADMIN"), getUserRequestsById);

router.get("/:id", protect, authorizeRoles("ADMIN"), getUser);

router.delete("/:id", protect, authorizeRoles("ADMIN"), removeUser);

module.exports = router;
