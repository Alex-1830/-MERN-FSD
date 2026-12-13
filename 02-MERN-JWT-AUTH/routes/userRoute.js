const express = require("express");

const router = express.Router();

const {
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
} = require("../controller/userController");

const {
    protect,
    authorizeRoles,
    ownProfileOrAdmin,
    preventUserRoleChange
} = require("../middleware/authMiddleware");

// ADMIN only
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);

// Own profile or ADMIN
router.get("/:id", protect, ownProfileOrAdmin, getAUser);

router.patch(
    "/:id",
    protect,
    ownProfileOrAdmin,
    preventUserRoleChange,
    updateUser
);

// ADMIN only
router.delete("/:id", protect, authorizeRoles("ADMIN"), deleteUser);

module.exports = router;