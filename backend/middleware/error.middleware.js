const multer = require("multer");

const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: "Requested endpoint not found"
    });
};

const errorHandler = (err, req, res, _next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "Uploaded image exceeds the 5MB size limit"
            });
        }
        return res.status(400).json({
            success: false,
            message: err.message || "File upload error"
        });
    }

    if (err?.isOperational) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            ...(err.details ? { details: err.details } : {})
        });
    }

    // Map known PostgreSQL errors without leaking internals
    if (err?.code === "23505") {
        return res.status(409).json({
            success: false,
            message: "A record with this value already exists"
        });
    }
    if (err?.code === "22P02" || err?.code === "23503" || err?.code === "23514") {
        return res.status(400).json({
            success: false,
            message: "Invalid input data provided"
        });
    }

    if (err?.name === "JsonWebTokenError" || err?.name === "TokenExpiredError") {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    if (err?.message === "Not allowed by CORS") {
        return res.status(403).json({
            success: false,
            message: "Origin not permitted by CORS policy"
        });
    }

    console.error("Unhandled Server Error:", err);

    return res.status(500).json({
        success: false,
        message: "An unexpected server error occurred"
    });
};

module.exports = {
    notFoundHandler,
    errorHandler
};
