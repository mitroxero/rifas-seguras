import axios from "axios";

const API_URL = process.env.REACT_APP_BACKEND_URL;
const api = axios.create({ baseURL: `${API_URL}/api` });

// Admin auth interceptor
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Public
export const getRaffles = () => api.get("/sorteos");
export const getRaffleBySlug = (slug) => api.get(`/sorteos/${slug}`);
export const getRaffleTickets = (raffleId, page = 0, limit = 500) =>
  api.get(`/sorteos/${raffleId}/boletos?page=${page}&limit=${limit}`);
export const reserveTickets = (data) => api.post("/boletos/reservar", data);
export const createCheckout = (data) => api.post("/checkout/crear", data);
export const getCheckoutStatus = (sessionId) => api.get(`/checkout/status/${sessionId}`);
export const verifyTickets = (dato) => api.get(`/verificar?dato=${dato}`);
export const getWinners = () => api.get("/ganadores");
export const getOrder = (orderId) => api.get(`/orden/${orderId}`);

// Admin Auth
export const adminLogin = (data) => api.post("/admin/auth/login", data);
export const adminMe = () => api.get("/admin/auth/me");

// Admin CRUD
export const adminGetRaffles = () => api.get("/admin/sorteos");
export const adminCreateRaffle = (data) => api.post("/admin/sorteos", data);
export const adminUpdateRaffle = (id, data) => api.put(`/admin/sorteos/${id}`, data);
export const adminDeleteRaffle = (id) => api.delete(`/admin/sorteos/${id}`);
export const adminGetTickets = (params) => api.get("/admin/boletos", { params });
export const adminUpdateTicket = (raffleId, number, status) =>
  api.put(`/admin/boletos/${raffleId}/${number}?status=${status}`);
export const adminGetOrders = (params) => api.get("/admin/ordenes", { params });
export const adminGetParticipants = (params) => api.get("/admin/participantes", { params });
export const adminGetDashboard = () => api.get("/admin/dashboard");
export const adminGetWinners = () => api.get("/admin/ganadores");
export const adminCreateWinner = (data) => api.post("/admin/ganadores", data);
export const adminExportExcel = (raffleId) =>
  api.get(`/admin/reportes/excel${raffleId ? `?raffle_id=${raffleId}` : ""}`, { responseType: "blob" });

export default api;
