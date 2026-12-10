const API_URL = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

if (!API_URL) {
  throw new Error('VITE_API_URL must be set to the backend API URL.');
}

const request = async (path, options = {}) => {
  const response = await fetch(`${API_URL}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Something went wrong.');
  }

  return result.data;
};

export const getHealth = () => request('/health');
export const getStats = () => request('/stats');
export const getSlots = () => request('/slots');
export const createSlot = (slotNumber) => request('/slots', { method: 'POST', body: JSON.stringify({ slotNumber }) });
export const updateSlot = (id, slotNumber) => request(`/slots/${id}`, { method: 'PUT', body: JSON.stringify({ slotNumber }) });
export const deleteSlot = (id) => request(`/slots/${id}`, { method: 'DELETE' });
export const enterParking = (entry) => request('/parking/entry', { method: 'POST', body: JSON.stringify(entry) });
export const exitParking = (slotId) => request(`/parking/exit/${slotId}`, { method: 'POST' });
export const getRecords = () => request('/parking/records');
