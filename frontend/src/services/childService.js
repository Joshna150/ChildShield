import api from "./api";

export const getPublicSummary = async () => {
    const response = await api.get("/children/summary");
    return response.data;
};

export const reportMissingChild = async (formData) => {
    const response = await api.post("/children/report", formData);
    return response.data;
};

export const getMyReports = async () => {
    const response = await api.get("/children/my-reports");
    return response.data;
};

export const getChildReportById = async (id) => {
    const response = await api.get(`/children/${id}`);
    return response.data;
};

export const getChildStatusHistory = async (id) => {
    const response = await api.get(`/children/${id}/history`);
    return response.data;
};


// Update an existing missing child report
export const updateChildReport = async (id, data) => {
    const response = await api.patch(`/children/${id}`, data);
    return response.data;
};

// Submit a removal request for a parent's own report
export const requestReportRemoval = async (id, reason) => {
    const response = await api.post(`/children/${id}/removal-request`, {
        reason,
    });
    return response.data;
};


// Get all pending removal requests (Police/Admin)
export const getPendingRemovalRequests = async () => {
    const response = await api.get("/children/removal-requests");
    return response.data;
};

// Approve or reject a removal request (Police/Admin)
export const reviewRemovalRequest = async (requestId, status, review_notes = "") => {
    const response = await api.patch(
        `/children/removal-requests/${requestId}`,
        {
            status,
            review_notes,
        }
    );

    return response.data;
};
