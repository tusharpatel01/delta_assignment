import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

// Attach token from localStorage on each request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Forms
export const getForms = () => api.get('/forms');
export const createForm = (data) => api.post('/forms', data);
export const getForm = (id) => api.get(`/forms/${id}`);
export const updateForm = (id, data) => api.put(`/forms/${id}`, data);
export const deleteForm = (id) => api.delete(`/forms/${id}`);
export const getFormAnalytics = (id) => api.get(`/forms/${id}/analytics`);

// Submissions
export const getSubmissions = (formId, page = 1) =>
  api.get(`/submissions/${formId}?page=${page}&limit=20`);
export const deleteSubmission = (id) => api.delete(`/submissions/${id}`);

export default api;
