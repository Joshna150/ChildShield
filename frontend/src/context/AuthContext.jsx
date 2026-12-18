import { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./AuthContextObject";
import {
    loginUser,
    registerUser,
    verifyUser,
} from "../services/authService";

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const verifyAuthentication = useCallback(async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            return null;
        }

        const data = await verifyUser();
        return data.user;
    }, []);

    useEffect(() => {
        let active = true;
        verifyAuthentication()
            .then((verifiedUser) => {
                if (active) {
                    setUser(verifiedUser);
                }
            })
            .catch(() => {
                if (active) {
                    localStorage.removeItem("token");
                    setUser(null);
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });
        return () => {
            active = false;
        };
    }, [verifyAuthentication]);

    useEffect(() => {
        const handleUnauthorized = () => {
            localStorage.removeItem("token");
            setUser(null);
        };

        window.addEventListener("childshield:unauthorized", handleUnauthorized);
        return () => {
            window.removeEventListener("childshield:unauthorized", handleUnauthorized);
        };
    }, []);

    const login = async (loginData) => {
        const data = await loginUser(loginData);
        localStorage.setItem("token", data.token);
        setUser(data.user);
        return data;
    };

    const register = async (userData) => {
        return await registerUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    const updateAuthUser = (updatedUser) => {
        setUser((prev) => ({ ...(prev || {}), ...updatedUser }));
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                updateAuthUser,
                refreshAuth: verifyAuthentication,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;