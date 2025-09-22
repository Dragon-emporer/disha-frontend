import axios from "axios";

// API base URL - use environment variable or fallback to localhost
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  updatePassword: async (passwordData) => {
    const response = await api.put("/auth/password", passwordData);
    return response.data;
  },
};

// Crypto API
export const cryptoAPI = {
  getMarketData: async (symbol, options = {}) => {
    const { interval = "1d", limit = 100, startTime, endTime } = options;
    const params = new URLSearchParams({
      interval,
      limit: limit.toString(),
    });

    if (startTime) params.append("startTime", startTime.toString());
    if (endTime) params.append("endTime", endTime.toString());

    const response = await api.get(`/crypto/market/${symbol}?${params}`);
    return response.data;
  },

  getTicker24hr: async (symbol = null) => {
    const params = symbol ? `?symbol=${symbol}` : "";
    const response = await api.get(`/crypto/ticker${params}`);
    return response.data;
  },

  getCurrentPrices: async (symbols) => {
    const response = await api.post("/crypto/prices", { symbols });
    return response.data;
  },

  getExchangeInfo: async () => {
    const response = await api.get("/crypto/exchange-info");
    return response.data;
  },

  getAvailableSymbols: async () => {
    const response = await api.get("/crypto/symbols");
    return response.data;
  },

  getFavorites: async () => {
    const response = await api.get("/crypto/favorites");
    return response.data;
  },
};

// User API
export const userAPI = {
  getProfile: async () => {
    const response = await api.get("/user/profile");
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await api.put("/user/profile", profileData);
    return response.data;
  },

  addFavorite: async (symbol) => {
    const response = await api.post(`/user/favorites/${symbol}`);
    return response.data;
  },

  removeFavorite: async (symbol) => {
    const response = await api.delete(`/user/favorites/${symbol}`);
    return response.data;
  },

  getPortfolio: async () => {
    const response = await api.get("/user/portfolio");
    return response.data;
  },

  addPortfolioEntry: async (entry) => {
    const response = await api.post("/user/portfolio", entry);
    return response.data;
  },

  deletePortfolioEntry: async (entryId) => {
    const response = await api.delete(`/user/portfolio/${entryId}`);
    return response.data;
  },
};

// Health check
export const healthCheck = async () => {
  try {
    const baseUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
    const response = await axios.get(`${baseUrl}/api/health`);
    return response.data;
  } catch (error) {
    throw new Error("Backend server is not responding");
  }
};

export default api;
