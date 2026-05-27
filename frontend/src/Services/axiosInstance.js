import axios from "axios";

const envBase = process.env.REACT_APP_API_BASE_URL;

const axiosInstance = axios.create({
  baseURL: envBase && envBase.trim() !== "" ? envBase : "/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: false,
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error);
    return Promise.reject(error);
  }
);

export default axiosInstance;
