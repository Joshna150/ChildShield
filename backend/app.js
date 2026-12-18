require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const childRoutes = require("./routes/child.routes");
const policeRoutes = require("./routes/police.routes");
const sightingRoutes = require("./routes/sighting.routes");
const notificationRoutes = require("./routes/notification.routes");
const adminRoutes = require("./routes/admin.routes");
const { notFoundHandler, errorHandler } = require("./middleware/error.middleware");

const app = express();

const parseAllowedOrigins = () => {
    const raw = process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173";
    return raw
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
};

const allowedOrigins = parseAllowedOrigins();

app.use(helmet());

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true
    })
);

const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 150,
    skip: () => process.env.NODE_ENV === "test",
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please slow down and try again shortly."
    }
});

app.use("/api", apiLimiter);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "ChildShield Alert Network API"
    });
});

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/children", childRoutes);
app.use("/api/police", policeRoutes);
app.use("/api/sightings", sightingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.locals.allowedOrigins = allowedOrigins;

module.exports = app;