import axios from "axios";

const api = axios.create({
  // Keep the API root in one place so local development and future env wiring
  // stay easy to change without touching the UI components.
  baseURL: "http://localhost:5001/api/",
});

export default api;
