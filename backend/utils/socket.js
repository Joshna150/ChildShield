const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const { findUserById } = require("../models/user.model");

let ioInstance = null;

const initSocket = (httpServer, allowedOrigins) => {
    ioInstance = new Server(httpServer, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST", "PATCH"],
            credentials: true
        }
    });

    ioInstance.use(async (socket, next) => {
        try {
            const rawToken =
                socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

            if (!rawToken) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(rawToken, process.env.JWT_SECRET);
            const user = await findUserById(decoded.id);

            if (!user || !user.is_active) {
                return next(new Error("Account unavailable"));
            }

            socket.user = {
                id: user.id,
                role: user.role,
                email: user.email
            };
            next();
        } catch {
            next(new Error("Invalid or expired token"));
        }
    });

    ioInstance.on("connection", (socket) => {
        if (socket.user) {
            socket.join(`user:${socket.user.id}`);
            socket.join(`role:${socket.user.role}`);
        }
    });

    return ioInstance;
};

const getIO = () => ioInstance;

const emitToUser = (userId, event, payload) => {
    if (!ioInstance || !userId) return;
    ioInstance.to(`user:${userId}`).emit(event, payload);
};

const emitToRole = (role, event, payload) => {
    if (!ioInstance || !role) return;
    ioInstance.to(`role:${role}`).emit(event, payload);
};

module.exports = {
    initSocket,
    getIO,
    emitToUser,
    emitToRole
};
