
import api from "./api";

// Backend stores lowercase lead statuses.
// Frontend displays capitalized statuses.
const toBackendStatus = (status) =>
    typeof status === "string" ? status.toLowerCase() : status;

const toFrontendStatus = (status) => {
    if (typeof status !== "string") return status;

    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const formatLead = (lead) => {
    if (!lead) return lead;

    return {
        ...lead,
        status: toFrontendStatus(lead.status),
    };
};

const formatLeadData = (data) => {
    if (!data || !data.status) return data;

    return {
        ...data,
        status: toBackendStatus(data.status),
    };
};

/* AUTH */
export const authApi = {
    login: (data) => api.post("/auth/login", data),

    register: (data) => api.post("/auth/register", data),

    googleLogin: (credential) => api.post("/auth/google", { credential }),

    me: () => api.get("/auth/me"),

    updateProfile: (data) => api.put("/auth/profile", data),
};

/* LEADS */
export const leadsApi = {
    list: async (params = {}) => {
        const query = {
            ...params,
            ...(params.status
                ? { status: toBackendStatus(params.status) }
                : {}),
        };

        const res = await api.get("/leads", { params: query });

        return {
            ...res,
            leads: res.leads?.map(formatLead) || [],
        };
    },

    get: async (id) => {
        const res = await api.get(`/leads/${id}`);

        return {
            ...res,
            lead: formatLead(res.lead),
        };
    },

    create: async (data) => {
        const res = await api.post("/leads", formatLeadData(data));

        return {
            ...res,
            lead: formatLead(res.lead),
        };
    },

    update: async (id, data) => {
        const res = await api.put(
            `/leads/${id}`,
            formatLeadData(data)
        );

        return {
            ...res,
            lead: formatLead(res.lead),
        };
    },

    remove: (id) => api.delete(`/leads/${id}`),

    reorder: (updates) =>
        api.patch("/leads/reorder", {
            updates: updates.map((item) => ({
                ...item,
                status: toBackendStatus(item.status),
            })),
        }),
};

/* CONTACTS */
export const contactsApi = {
    list: (params = {}) =>
        api.get("/contacts", { params }),

    get: (id) =>
        api.get(`/contacts/${id}`),

    create: (data) =>
        api.post("/contacts", data),

    update: (id, data) =>
        api.put(`/contacts/${id}`, data),

    remove: (id) =>
        api.delete(`/contacts/${id}`),
};

/* NOTES */
export const notesApi = {
    list: (params = {}) =>
        api.get("/notes", { params }),

    create: (data) =>
        api.post("/notes", data),

    update: (id, data) =>
        api.put(`/notes/${id}`, data),

    remove: (id) =>
        api.delete(`/notes/${id}`),
};

/* TASKS */
export const tasksApi = {
    list: (params = {}) =>
        api.get("/tasks", { params }),

    create: (data) =>
        api.post("/tasks", data),

    update: (id, data) =>
        api.put(`/tasks/${id}`, data),

    remove: (id) =>
        api.delete(`/tasks/${id}`),
};

/* AI */
export const aiApi = {
    status: () =>
        api.get("/ai/status"),

    leadSummary: (data) =>
        api.post("/ai/lead-summary", {
            leadId: typeof data === "string" ? data : data?.leadId,
        }),

    generateEmail: async (data) => {
        const response = await api.post("/ai/generate-email", data);
        return response.data;
    },

    salesInsights: async (data = {}) => {
        const response = await api.post("/ai/sales-insights", data);
        return response.data;
    },
};

/* EMAIL */
export const emailApi = {
    send: (data) => api.post("/emails/send", data),
};

/* ANALYTICS */
export const analyticsApi = {
    overview: async () => {
        const res = await api.get("/analytics/overview");

        return {
            ...res,

            pipeline: res.pipeline?.map((item) => ({
                ...item,
                stage: toFrontendStatus(item.stage),
            })) || [],

            recentLeads: res.recentLeads?.map((lead) => ({
                ...lead,
                status: toFrontendStatus(lead.status),
            })) || [],
        };
    },
};
