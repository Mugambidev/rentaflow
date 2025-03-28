// Do NOT import axios; it's loaded via CDN as a global variable
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Generic apiRequest function
export const apiRequest = async (method, url, data = null) => {
  try {
    // For GET requests, convert data to query parameters
    if (method.toLowerCase() === 'get' && data) {
      const queryString = new URLSearchParams(data).toString();
      url = `${url}?${queryString}`;
    }

    switch (method.toLowerCase()) {
      case 'get':
        return await API.get(url);
      case 'post':
        return await API.post(url, data);
      case 'put':
        return await API.put(url, data);
      case 'delete':
        return await API.delete(url);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  } catch (error) {
    throw error;
  }
};

// Auth
export const register = (data) => apiRequest('post', '/auth/register', data);
export const login = (data) => apiRequest('post', '/auth/login', data);

// Contracts
export const createContract = (data) => apiRequest('post', '/contracts', data);
export const getContracts = () => apiRequest('get', '/contracts');
export const updateContract = (id, data) => apiRequest('put', `/contracts/${id}`, data);
export const deleteContract = (id) => apiRequest('delete', `/contracts/${id}`);

// Messages
export const sendMessage = (data) => apiRequest('post', '/messages', data);
export const getMessages = () => apiRequest('get', '/messages');

// Payments
export const createPayment = (data) => apiRequest('post', '/payments', data);
export const getPayments = () => apiRequest('get', '/payments');

// Visitors
export const createVisitorLog = (data) => apiRequest('post', '/visitors', data);
export const getVisitorLogs = () => apiRequest('get', '/visitors');

export default API;