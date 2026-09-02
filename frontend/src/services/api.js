import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

// Request interceptor — attach the JWT from localStorage's 'user' object
api?.interceptors?.request?.use(
  (config) => {
    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      try {
        const user = JSON.parse(rawUser);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (e) {
        // malformed localStorage value — ignore, request goes out unauthenticated
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — on 401, clear session and bounce to login
api?.interceptors?.response?.use(
  (response) => response,
  (error) => {
    if (error?.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;