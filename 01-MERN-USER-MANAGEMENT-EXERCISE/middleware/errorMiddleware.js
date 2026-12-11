
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = err.errors;

    // Duplicate email
    if (err.code === 11000) {
        statusCode = 409;
        message = "Email already exists";
        errors = undefined;
    }

    // Mongoose validation error
    else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation failed";
        errors = Object.values(err.errors).map(
            item => item.message
        );
    }

    // Invalid MongoDB ID
    else if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid user ID";
        errors = undefined;
    }

    // Invalid JSON request
    else if (err instanceof SyntaxError && err.status === 400) {
        statusCode = 400;
        message = "Invalid JSON request";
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
