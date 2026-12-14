const User = require("../model/userSchema");

const registerUser = async (userData) => {
    const { name, email, password, age } = userData;

    const user = new User({
        name,
        email,
        password,
        age,
        role: "USER"
    });

    await user.save();

    return user;
};

const loginUser = async (email, password) => {
    if (!email || !password) {
        const error = new Error("Email and password are required");
        error.statusCode = 400;
        throw error;
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
        const error = new Error("User not found with this email");
        error.statusCode = 404;
        throw error;
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        const error = new Error("Incorrect password");
        error.statusCode = 401;
        throw error;
    }

    return user;
};

module.exports = {
    registerUser,
    loginUser
};