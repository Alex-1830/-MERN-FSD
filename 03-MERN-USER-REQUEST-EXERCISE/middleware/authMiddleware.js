
const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

// Verify login using the JWT cookie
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

// Check the required role
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            const requiredRole = roles[0];

            const error = new Error(
                `Access denied: ${requiredRole} role required`
            );

            error.statusCode = 403;
            return next(error);
        }

        next();
    };
};

// Allow only the owner of a request
const requestOwnerOnly = (req, res, next) => {
    if (req.user._id.toString() !== req.request.user.toString()) {
        const error = new Error(
            "Access denied: you can only access your own requests"
        );

        error.statusCode = 403;
        return next(error);
    }

    next();
};

module.exports = {
    protect,
    authorizeRoles,
    requestOwnerOnly
};
