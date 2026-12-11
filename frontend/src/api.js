const API_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

if (!API_URL) {
  throw new Error('VITE_API_URL must be set to the backend API URL.');
}

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    const error = new Error(result.message || 'Something went wrong.');
    error.status = response.status;
    throw error;
  }

  return result.data;
};

export const getHealth = () => request('/health');
export const getStats = () => request('/stats');
export const getSlots = () => request('/slots');
const adminRequest = (path, token, options) => request(path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
export const createSlot = (slotNumber, token) => adminRequest('/slots', token, { method: 'POST', body: JSON.stringify({ slotNumber: slotNumber.trim() }) });
export const updateSlot = (id, slotNumber, token) => adminRequest(`/slots/${id}`, token, { method: 'PUT', body: JSON.stringify({ slotNumber: slotNumber.trim() }) });
export const deleteSlot = (id, token) => adminRequest(`/slots/${id}`, token, { method: 'DELETE' });
export const enterParking = (entry) => request('/parking/entry', { method: 'POST', body: JSON.stringify(entry) });
export const exitParking = (slotId) => request(`/parking/exit/${slotId}`, { method: 'POST' });
export const getRecords = () => request('/parking/records');
export const loginAdmin = (password) => request('/admin/login', { method: 'POST', body: JSON.stringify({ password }) });
export const getAdminMe = (token) => adminRequest('/admin/me', token, { method: 'GET' });
