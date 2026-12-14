const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";
    let errors = err.errors;

    if (err.code === 11000) {
        statusCode = 409;
        message = "Email already exists";
        errors = undefined;
    }

    else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";

        errors = Object.values(err.errors).map(
            item => item.message
        );
    }

    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid user id";
        errors = undefined;
    }

    else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token expired, please login again";
        errors = undefined;
    }

    else if (err.name === "JsonWebTokenError" ||
             err.name === "NotBeforeError") {
        statusCode = 401;
        message = "Invalid token";
        errors = undefined;
    }

    else if (statusCode === 500) {
        message = "Internal server error";
        errors = undefined;
    }

    const response = {
        success: false,
        message
    };

    if (errors) {
        response.errors = Array.isArray(errors)
            ? errors
            : [errors];
    }

    res.status(statusCode).json(response);
};

module.exports = errorMiddleware;