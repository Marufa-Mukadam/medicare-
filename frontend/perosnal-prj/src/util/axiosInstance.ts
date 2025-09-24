import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { getAuthToken } from "./auth";
import { toastError } from "./toast";
import { store } from "../util/redux/store";
import { setAccessToken, clearAuth } from "../util/redux/slice";
// Setup Axios instance
const axiosInstance = axios.create({
  baseURL: "http://localhost:3000",
});

// Optional: Grace period in seconds
async function getNewAccessToken() {
  try {
    const response = await axios.post(
      "http://localhost:3000/auth/refresh-token",
      {},
      {
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        withCredentials: true,
      }
    );
    console.log(response.status, "token");
    const newAccessToken = response.data.accessToken;
    localStorage.setItem("accessToken", newAccessToken);
    return newAccessToken;
  } catch (error) {
    console.error("refreshtoken", error);
    throw error;
  }
}

// Decode and check token expiry
function isTokenExpired(token: string) {
  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000; // current time in seconds
    console.log(decoded, "decoded Token");
    return typeof decoded.exp === "number" ? decoded.exp <= currentTime : true;
  } catch (err) {
    console.error("token expiry error", err);
    return true; // If token is invalid or can't be decoded, treat as expired
  }
}

// Add request interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    // let accessToken = getAuthToken();
    const state = store.getState();
    let accessToken = state.auth.accessToken;
    if (accessToken && isTokenExpired(accessToken)) {
      try {
        accessToken = await getNewAccessToken();

        if (accessToken) {
          store.dispatch(setAccessToken(accessToken));
        } else {
          store.dispatch(clearAuth());

          window.location.href = "/login";
        }
      } catch (error) {
        console.error(error, "refreshtoken api error");
        store.dispatch(clearAuth());
        // clearRole();
        window.location.href = "/login";
        toastError("Session expired");
        // e.g., redirect to login
      }
    }

    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Request interceptor to attach access token
// axiosInstance.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem("accessToken");
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// Response interceptor to catch 401s
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if it's a 401 and not already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await getNewAccessToken();

        // Update Authorization header and retry original request
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Optionally clear token and redirect to login
        store.dispatch(clearAuth());
        // clearRole();

        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 419) {
      store.dispatch(clearAuth());
      // clearRole();
      window.location.href = "/login";
      toastError("Session expired please login again");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
