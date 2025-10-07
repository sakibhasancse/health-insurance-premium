// API service for backend communication
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("API Request: Adding auth token to request", config.url);
    } else {
      console.log("API Request: No token found for request", config.url);
    }
    return config;
  },
  (error) => {
    console.error("API Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.data || error.message);

    if (error.response?.status === 401) {
      // Unauthorized - remove token and redirect to login
      console.log("Unauthorized access - clearing auth data");
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Only redirect if not already on login page
      if (!window.location.pathname.includes("/login")) {
        toast.error("Session expired. Please login again.");
        window.location.href = "/login";
      }
    } else if (error.response?.status >= 500) {
      toast.error("Server error. Please try again later.");
    } else if (error.response?.data?.error) {
      // Show specific error message from backend
      toast.error(error.response.data.error);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email, password) => {
    try {
      console.log("Attempting login for:", email);
      const response = await api.post("/auth/login", { email, password });
      console.log("Login response:", response.data);
      return response.data;
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      throw error;
    }
  },

  register: async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await api.put("/auth/change-password", {
      current_password: currentPassword,
      new_password: newPassword,
    });
    return response.data;
  },

  updateProfile: async (name, email) => {
    const response = await api.put("/auth/profile", { name, email });
    return response.data;
  },
};

// Predictions API
export const predictionsAPI = {
  predict: async (inputData, modelType = "random_forest") => {
    const response = await api.post("/predictions/predict", {
      ...inputData,
      model_type: modelType,
    });
    return response.data;
  },

  getHistory: async (page = 1, limit = 20) => {
    const response = await api.get(
      `/predictions/history?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  getPredictionDetails: async (predictionId) => {
    const response = await api.get(`/predictions/${predictionId}`);
    return response.data;
  },

  whatIfAnalysis: async (predictionId, modifications) => {
    const response = await api.post(`/predictions/${predictionId}/what-if`, {
      modifications,
    });
    return response.data;
  },

  getUserStats: async () => {
    const response = await api.get("/predictions/stats");
    return response.data;
  },
};

// ML API
export const mlAPI = {
  getAvailableModels: async () => {
    const response = await api.get("/ml/models");
    return response.data;
  },

  calculateHealthRisk: async (inputData) => {
    const response = await api.post("/ml/health-risk", inputData);
    return response.data;
  },

  checkBias: async (scenarios, modelType) => {
    const response = await api.post("/ml/bias-check", {
      scenarios,
      model_type: modelType,
    });
    return response.data;
  },

  generateSyntheticData: async (numSamples, baseProfile) => {
    const response = await api.post("/ml/synthetic-data", {
      num_samples: numSamples,
      base_profile: baseProfile,
    });
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getAllUsers: async (page = 1, limit = 50, search = "") => {
    const response = await api.get(
      `/admin/users?page=${page}&limit=${limit}&search=${search}`
    );
    return response.data;
  },

  getUserDetails: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  toggleUserStatus: async (userId) => {
    const response = await api.put(`/admin/users/${userId}/toggle-status`);
    return response.data;
  },

  getAllPredictions: async (page = 1, limit = 50, filters = {}) => {
    let url = `/admin/predictions?page=${page}&limit=${limit}`;

    if (filters.userId) {
      url += `&user_id=${filters.userId}`;
    }
    if (filters.modelType) {
      url += `&model_type=${filters.modelType}`;
    }

    const response = await api.get(url);
    return response.data;
  },

  getAnalyticsOverview: async () => {
    const response = await api.get("/admin/analytics/overview");
    return response.data;
  },

  getAnalyticsTrends: async (days = 30) => {
    const response = await api.get(`/admin/analytics/trends?days=${days}`);
    return response.data;
  },

  retrainModels: async (datasetFile) => {
    const formData = new FormData();
    formData.append("dataset", datasetFile);

    const response = await api.post("/ml/retrain", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

export default api;
