import api from "./api";

export const getPoliceDashboard = async () => {
    const response = await api.get("/police/dashboard");
    return response.data;
};

export const getAllPoliceReports = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
            ([, v]) => v !== undefined && v !== null && v !== ""
        )
    );
    const response = await api.get("/police/reports", { params: cleanParams });
    return response.data;
};

export const getPoliceReport = async (id) => {
    const response = await api.get(`/police/reports/${id}`);
    return response.data;
};

export const updatePoliceStatus = async (id, status, notes = "") => {
    const response = await api.patch(`/police/reports/${id}/status`, {
        status,
        notes,
    });
    return response.data;
};

export const verifyPoliceReport = async (
    id,
    verification_status,
    verification_notes = ""
) => {
    const response = await api.patch(`/police/reports/${id}/verify`, {
        verification_status,
        verification_notes,
    });
    return response.data;
};
