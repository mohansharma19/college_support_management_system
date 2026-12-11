
import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api/developer",
});

API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Dashboard
export const getDeveloperDashboard = async () => {
    const response = await API.get("/dashboard");
    return response.data;
};

// Assigned Tickets
export const getAssignedTickets = async () => {
    const response = await API.get("/tickets");
    return response.data;
};

// Ticket Details
export const getDeveloperTicketDetails = async (id) => {
    const response = await API.get(`/tickets/${id}`);
    return response.data;
};

// Update Status
export const updateDeveloperTicketStatus = async (id, status) => {
    const response = await API.put(`/tickets/${id}/status`, {
        status,
    });

    return response.data;
};

// Add Comment
export const addDeveloperComment = async (id, message) => {
    const response = await API.post(`/tickets/${id}/comments`, {
        message,
    });

    return response.data;
};
     