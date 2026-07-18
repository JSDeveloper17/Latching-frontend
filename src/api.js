import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true
});

const shouldLogApiDetails = !import.meta.env.PROD;

api.interceptors.request.use((config) => {
  if (shouldLogApiDetails) {
    console.info("[API request]", {
      method: config.method?.toUpperCase(),
      url: `${config.baseURL}${config.url}`
    });
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    if (shouldLogApiDetails) {
      console.info("[API success]", {
        method: response.config.method?.toUpperCase(),
        url: response.config.url,
        status: response.status,
        requestId: response.headers["x-request-id"]
      });
    }

    return response;
  },
  (error) => {
    if (shouldLogApiDetails) {
      console.error("[API error]", {
        method: error.config?.method?.toUpperCase(),
        url: error.config?.url,
        status: error.response?.status,
        requestId: error.response?.headers?.["x-request-id"],
        message: error.response?.data?.message || error.message
      });
    }

    return Promise.reject(error);
  }
);

export function reportUrl(path) {
  if (!path) return "";
  return `${API_BASE_URL}${path}`;
}
