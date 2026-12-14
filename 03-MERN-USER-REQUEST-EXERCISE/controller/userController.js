
const {
    getAllUsers,
    getUserById,
    getUserRequests,
    deleteUser
} = require("../service/userServices");

const getUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();

        res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            count: users.length,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

const getUser = async (req, res, next) => {
    try {
        const user = await getUserById(req.params.id);

        res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: user
        });
    } catch (error) {
        next(error);
    }
};

const getUserRequestsById = async (req, res, next) => {
    try {
        const requests = await getUserRequests(req.params.id);

        res.status(200).json({
            success: true,
            message: "User requests fetched successfully",
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

const removeUser = async (req, res, next) => {
    try {
        const result = await deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: "User and associated requests deleted successfully",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getUser,
    getUserRequestsById,
    removeUser
};
