import api from "./api";

export const submitSighting = async (reportId, sightingData) => {
    const response = await api.post(
        `/sightings/report/${reportId}`,
        sightingData
    );
    return response.data;
};

export const getReportSightings = async (reportId) => {
    const response = await api.get(`/sightings/report/${reportId}`);
    return response.data;
};

export const getAllSightings = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
            ([, v]) => v !== undefined && v !== null && v !== ""
        )
    );
    const response = await api.get("/sightings", { params: cleanParams });
    return response.data;
};

export const reviewSighting = async (id, status, review_notes = "") => {
    const response = await api.patch(`/sightings/${id}/review`, {
        status,
        review_notes,
    });
    return response.data;
};
