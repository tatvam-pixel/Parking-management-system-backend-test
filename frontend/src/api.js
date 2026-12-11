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
const authRequest = (path, token, options = {}) => request(path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } });
export const getSlots = (token) => token ? authRequest('/slots', token) : request('/slots');
export const createSlot = (slotNumber, token) => authRequest('/slots', token, { method: 'POST', body: JSON.stringify({ slotNumber: slotNumber.trim() }) });
export const updateSlot = (id, slotNumber, token) => authRequest(`/slots/${id}`, token, { method: 'PUT', body: JSON.stringify({ slotNumber: slotNumber.trim() }) });
export const deleteSlot = (id, token) => authRequest(`/slots/${id}`, token, { method: 'DELETE' });
export const getRecords = (token) => authRequest('/parking/records', token);
export const enterParking = (entry, token) => authRequest('/parking/entry', token, { method: 'POST', body: JSON.stringify(entry) });
export const exitParking = (slotId, token) => authRequest(`/parking/exit/${slotId}`, token, { method: 'POST' });
export const registerUser = (user) => request('/auth/register', { method: 'POST', body: JSON.stringify(user) });
export const loginUser = (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const getAuthMe = (token) => authRequest('/auth/me', token);
export const loginAdmin = (password) => request('/admin/login', { method: 'POST', body: JSON.stringify({ password }) });
export const getAdminMe = (token) => authRequest('/admin/me', token, { method: 'GET' });
