import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

function createApiError(error, fallbackMessage) {
  const responseMessage =
    error.response?.data?.message ||
    error.response?.data?.error ||
    (typeof error.response?.data === "string" ? error.response.data : "");

  let message = responseMessage || fallbackMessage;

  if (!error.response && error.request) {
    message = "Unable to reach the server. Check that the API is running and try again.";
  }

  const apiError = new Error(message);
  apiError.status = error.response?.status;
  return apiError;
}

export async function getProducts() {
  try {
    const response = await api.get("/products");
    const products = Array.isArray(response.data)
      ? response.data
      : response.data?.products || response.data?.data;
    return Array.isArray(products) ? products : [];
  } catch (error) {
    throw createApiError(error, "Products could not be loaded.");
  }
}

export async function getProductById(id) {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data?.product || response.data?.data || response.data;
  } catch (error) {
    throw createApiError(error, "The product could not be loaded.");
  }
}

export async function createProduct(productData) {
  try {
    const response = await api.post("/products", productData);
    return response.data?.product || response.data?.data || response.data;
  } catch (error) {
    throw createApiError(error, "The product could not be created.");
  }
}

export async function updateProduct(id, productData) {
  try {
    const response = await api.put(`/products/${id}`, productData);
    return response.data?.product || response.data?.data || response.data;
  } catch (error) {
    throw createApiError(error, "The product could not be updated.");
  }
}

export async function deleteProduct(id) {
  try {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  } catch (error) {
    throw createApiError(error, "The product could not be deleted.");
  }
}

export default api;
