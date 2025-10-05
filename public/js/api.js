const API_URL = window.location.origin + '/api';

function getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}

async function apiRequest(endpoint, options = {}) {
    const headers = getAuthHeaders();
    const config = {
        ...options,
        headers: {
            ...headers,
            ...options.headers
        }
    };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();
        return { response, data };
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

const api = {
    async login(email, password) {
        return apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
    },

    async register(username, email, password) {
        return apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });
    },

    async getMe() {
        return apiRequest('/auth/me');
    },

    async getCategories(type) {
        const url = type ? `/categories?type=${type}` : '/categories';
        return apiRequest(url);
    },

    async createCategory(name, type) {
        return apiRequest('/categories', {
            method: 'POST',
            body: JSON.stringify({ name, type })
        });
    },

    async getTransactions(params = {}) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `/transactions?${query}` : '/transactions';
        return apiRequest(url);
    },

    async createTransaction(transaction) {
        return apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transaction)
        });
    },

    async getStats(startDate, endDate) {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);
        const query = params.toString();
        const url = query ? `/transactions/stats/summary?${query}` : '/transactions/stats/summary';
        return apiRequest(url);
    }
};

