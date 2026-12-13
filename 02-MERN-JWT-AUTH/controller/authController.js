const authService = require("../service/authServices");
const generateToken = require("../utils/generateToken");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
};

const register = async (req, res, next) => {
    try {
        const user = await authService.registerUser(req.body || {});

        const userData = user.toObject();
        delete userData.password;

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: userData
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        const user = await authService.loginUser(email, password);

        const token = generateToken(user._id);

        res.cookie("token", token, cookieOptions);

        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: userData
        });
    } catch (error) {
        next(error);
    }
};

const logout = (req, res, next) => {
    try {
        res.clearCookie("token", cookieOptions);

        res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });
    } catch (error) {
        next(error);
    }
};

const me = async (req, res, next) => {
    try {
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    logout,
    me
};