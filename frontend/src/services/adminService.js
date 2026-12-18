import api from "./api";

export const getAdminDashboard = async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
};

export const getAdminUsers = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
            ([, v]) => v !== undefined && v !== null && v !== ""
        )
    );
    const response = await api.get("/admin/users", { params: cleanParams });
    return response.data;
};

export const createAdminUser = async (userData) => {
    const response = await api.post("/admin/users", userData);
    return response.data;
};

export const updateUserStatus = async (id, is_active) => {
    const response = await api.patch(`/admin/users/${id}/status`, {
        is_active,
    });
    return response.data;
};

export const updateUserRole = async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
};

export const getAdminReports = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
            ([, v]) => v !== undefined && v !== null && v !== ""
        )
    );
    const response = await api.get("/admin/reports", { params: cleanParams });
    return response.data;
};

export const getAdminActivity = async (limit = 25) => {
    const response = await api.get("/admin/activity", { params: { limit } });
    return response.data;
};
