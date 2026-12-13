const mongoose = require("mongoose");
const User = require("../model/userSchema");

const validateId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error("Invalid user id");
        error.statusCode = 400;
        throw error;
    }
};

const getAllUsers = async () => {
    return await User.find();
};

const getAUser = async (id) => {
    validateId(id);

    const user = await User.findById(id);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

const updateUser = async (id, updateData) => {
    validateId(id);

    if (!updateData || typeof updateData !== "object" ||
        Array.isArray(updateData) || Object.keys(updateData).length === 0) {
        const error = new Error("No fields provided to update");
        error.statusCode = 400;
        throw error;
    }

    const allowedFields = ["name", "email", "password", "age", "role"];

    const invalidFields = Object.keys(updateData).filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        const error = new Error("Invalid update fields");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findById(id);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    for (const field of Object.keys(updateData)) {
        user[field] = updateData[field];
    }

    await user.save();

    return user;
};

const deleteUser = async (id) => {
    validateId(id);

    const user = await User.findByIdAndDelete(id);

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return true;
};

module.exports = {
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};