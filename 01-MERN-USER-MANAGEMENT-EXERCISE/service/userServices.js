
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../model/userSchema");

// Remove password before returning user data
const sanitizeUser = (user) => {
    const data = user.toObject();
    delete data.password;
    return data;
};

// Validate password before hashing
const validatePassword = (password) => {
    const errors = [];

    if (typeof password !== "string") {
        return ["Password must be a string"];
    }

    if (password.length < 8) {
        errors.push("Password must be at least 8 characters");
    }

    if (!/[A-Z]/.test(password)) {
        errors.push("Password must contain an uppercase letter");
    }

    if (!/[a-z]/.test(password)) {
        errors.push("Password must contain a lowercase letter");
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        errors.push("Password must contain a special character");
    }

    return errors;
};

// Validate email
const validateEmail = (email) => {
    return typeof email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

// Create user
const createUser = async (userData) => {
    const errors = [];

    if (typeof userData.name !== "string" ||
        !userData.name.trim()) {
        errors.push("Name is required");
    }

    if (!validateEmail(userData.email)) {
        errors.push("Please enter a valid email");
    }

    if (userData.password === undefined) {
        errors.push("Password is required");
    } else {
        errors.push(...validatePassword(userData.password));
    }

    if (
        userData.age === undefined ||
        userData.age === null ||
        userData.age === "" ||
        !Number.isFinite(Number(userData.age)) ||
        Number(userData.age) < 18
    ) {
        errors.push("Age must be 18 or above");
    }

    if (
        userData.role !== undefined &&
        !["USER", "ADMIN"].includes(userData.role)
    ) {
        errors.push("Role must be USER or ADMIN");
    }

    if (errors.length > 0) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = errors;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const user = await User.create({
        name: userData.name,
        email: userData.email.trim().toLowerCase(),
        password: hashedPassword,
        age: Number(userData.age),
        role: userData.role || "USER"
    });

    return sanitizeUser(user);
};

// Get all users
const getAllUsers = async () => {
    return await User.find().select("-password");
};

// Validate MongoDB ID
const validateId = (id) => {
    if (!mongoose.isValidObjectId(id)) {
        const error = new Error("Invalid user ID");
        error.statusCode = 400;
        throw error;
    }
};

// Get single user
const getAUser = async (id) => {
    validateId(id);

    const user = await User.findById(id).select("-password");

    if (!user) {
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    return user;
};

// Update user
const updateUser = async (id, updateData) => {
    validateId(id);

    const allowedFields = ["name", "email", "password", "age", "role"];

    const fields = Object.keys(updateData);

    if (fields.length === 0) {
        const error = new Error("Update body cannot be empty");
        error.statusCode = 400;
        throw error;
    }

    const invalidFields = fields.filter(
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

    const errors = [];

    if (fields.includes("name")) {
        if (
            typeof updateData.name !== "string" ||
            !updateData.name.trim()
        ) {
            errors.push("Name cannot be empty");
        } else {
            user.name = updateData.name;
        }
    }

    if (fields.includes("email")) {
        if (!validateEmail(updateData.email)) {
            errors.push("Please enter a valid email");
        } else {
            user.email = updateData.email.trim().toLowerCase();
        }
    }

    if (fields.includes("password")) {
        errors.push(...validatePassword(updateData.password));

        if (typeof updateData.password === "string" &&
            validatePassword(updateData.password).length === 0) {
            user.password = await bcrypt.hash(updateData.password, 10);
        }
    }

    if (fields.includes("age")) {
        if (
            updateData.age === "" ||
            updateData.age === null ||
            !Number.isFinite(Number(updateData.age)) ||
            Number(updateData.age) < 18
        ) {
            errors.push("Age must be 18 or above");
        } else {
            user.age = Number(updateData.age);
        }
    }

    if (fields.includes("role")) {
        if (!["USER", "ADMIN"].includes(updateData.role)) {
            errors.push("Role must be USER or ADMIN");
        } else {
            user.role = updateData.role;
        }
    }

    if (errors.length > 0) {
        const error = new Error("Validation failed");
        error.statusCode = 400;
        error.errors = errors;
        throw error;
    }

    await user.save();

    return sanitizeUser(user);
};

// Delete user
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
    createUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};
