import api from './api';

// Authentication services
export const authService = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    getProfile: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },
};

// Complaint services
export const complaintService = {
    create: async (complaintData) => {
        const response = await api.post('/complaints', complaintData);
        return response.data;
    },

    getAll: async () => {
        const response = await api.get('/complaints');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/complaints/${id}`);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/complaints/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/complaints/${id}`);
        return response.data;
    },

    getStats: async () => {
        const response = await api.get('/complaints/stats/summary');
        return response.data;
    },

    submitFeedback: async (id, feedbackData) => {
        const response = await api.post(`/complaints/${id}/feedback`, feedbackData);
        return response.data;
    },

    getFeedback: async (id) => {
        const response = await api.get(`/complaints/${id}/feedback`);
        return response.data;
    },
};

// Department services
export const departmentService = {
    getAll: async () => {
        const response = await api.get('/departments');
        return response.data;
    },

    create: async (departmentData) => {
        const response = await api.post('/departments', departmentData);
        return response.data;
    },
};
