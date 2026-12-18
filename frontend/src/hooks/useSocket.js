import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import useAuth from "./useAuth";

const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

function useSocket(handlers = {}) {
    const { user } = useAuth();
    const handlersRef = useRef(handlers);

    useEffect(() => {
        handlersRef.current = handlers;
    }, [handlers]);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!user || !token) return undefined;

        const socket = io(SOCKET_URL, {
            auth: { token },
            transports: ["websocket", "polling"],
        });

        socket.on("notification:new", (payload) => {
            handlersRef.current?.onNotification?.(payload);
        });

        socket.on("report:created", (payload) => {
            handlersRef.current?.onReportCreated?.(payload);
        });

        socket.on("report:updated", (payload) => {
            handlersRef.current?.onReportUpdated?.(payload);
        });

        socket.on("sighting:created", (payload) => {
            handlersRef.current?.onSightingCreated?.(payload);
        });

        return () => {
            socket.disconnect();
        };
    }, [user]);
}

export default useSocket;
