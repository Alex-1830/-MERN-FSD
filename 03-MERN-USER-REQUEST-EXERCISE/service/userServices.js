
const mongoose = require("mongoose");
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

const validateUserId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error("Invalid user id");
        error.statusCode = 400;
        throw error;
    }
};

const getAllUsers = async () => {
    return await User.find().select("-password").sort({ createdAt: -1 });
};

const getUserById = async (id) => {
    validateUserId(id);

    const user = await User.findById(id).select("-password");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

const getUserRequests = async (id) => {
    validateUserId(id);

    const user = await User.findById(id).select("_id");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return await Request.find({ user: id })
        .populate("user", "name email role")
        .populate("reviewedBy", "name email")
        .sort({ createdAt: -1 });
};

const deleteUser = async (id) => {
    validateUserId(id);

    const user = await User.findById(id);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    if (user.role === "ADMIN") {
        const error = new Error("Admin account cannot be deleted");
        error.statusCode = 403;
        throw error;
    }

    const result = await Request.deleteMany({ user: id });

    await User.findByIdAndDelete(id);

    return {
        deletedUser: {
            id: user._id,
            name: user.name,
            email: user.email
        },
        deletedRequests: result.deletedCount
    };
};

module.exports = {
    getAllUsers,
    getUserById,
    getUserRequests,
    deleteUser
};
