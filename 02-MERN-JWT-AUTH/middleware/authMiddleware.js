const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            const error = new Error("Not authorized, please login");
            error.statusCode = 401;
            throw error;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if (!user) {
            const error = new Error("User no longer exists");
            error.statusCode = 401;
            throw error;
        }

        req.user = user;

        next();
    } catch (error) {
        next(error);
    }
};

// Check allowed roles
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            const error = new Error("Access denied: ADMIN role required");
            error.statusCode = 403;
            return next(error);
        }

        next();
    };
};

// Allow own profile or ADMIN
const ownProfileOrAdmin = (req, res, next) => {
    const isOwner = req.user._id.toString() === req.params.id;

    if (!isOwner && req.user.role !== "ADMIN") {
        const error = new Error(
            "Access denied: you can only access your own profile"
        );

        error.statusCode = 403;
        return next(error);
    }

    next();
};

// USER cannot update role
const preventUserRoleChange = (req, res, next) => {
    if (
        req.user.role === "USER" &&
        Object.prototype.hasOwnProperty.call(req.body || {}, "role")
    ) {
        const error = new Error("Only ADMIN can change a role");
        error.statusCode = 403;
        return next(error);
    }

    next();
};

module.exports = {
    protect,
    authorizeRoles,
    ownProfileOrAdmin,
    preventUserRoleChange
};