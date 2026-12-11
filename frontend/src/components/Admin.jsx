import { useState } from 'react';
import { createSlot, deleteSlot, loginAdmin, updateSlot } from '../api';
import Message from './Message';

const Admin = ({ isAdmin, token, slots, loading, error, refreshSlots, onLogin, onLogout, onUnauthorized }) => {
  const [password, setPassword] = useState('');
  const [slotNumber, setSlotNumber] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingNumber, setEditingNumber] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const trimmedSlotNumber = slotNumber.trim();

  const handleError = (requestError) => {
    if (requestError.status === 401) {
      onUnauthorized();
      setMessage({ type: 'error', text: 'Session expired, please log in again' });
      return;
    }

    setMessage({ type: 'error', text: requestError.message });
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { token: newToken } = await loginAdmin(password);
      sessionStorage.setItem('adminToken', newToken);
      setPassword('');
      onLogin(newToken);
      setMessage({ type: 'success', text: 'Logged in as admin.' });
    } catch (requestError) { handleError(requestError); } finally { setSaving(false); }
  };

  const addSlot = async (event) => {
    event.preventDefault();
    if (!trimmedSlotNumber) {
      setMessage({ type: 'error', text: 'Enter a slot number.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await createSlot(trimmedSlotNumber, token);
      setSlotNumber('');
      await refreshSlots();
      setMessage({ type: 'success', text: 'Slot added successfully.' });
    } catch (requestError) { handleError(requestError); } finally { setSaving(false); }
  };

  const saveEdit = async (id) => {
    setSaving(true);
    setMessage(null);
    try {
      await updateSlot(id, editingNumber, token);
      setEditingId(null);
      await refreshSlots();
      setMessage({ type: 'success', text: 'Slot updated successfully.' });
    } catch (requestError) { handleError(requestError); } finally { setSaving(false); }
  };

  const removeSlot = async (id) => {
    setSaving(true);
    setMessage(null);
    try {
      await deleteSlot(id, token);
      setDeleteConfirmId(null);
      await refreshSlots();
      setMessage({ type: 'success', text: 'Slot deleted successfully.' });
    } catch (requestError) { handleError(requestError); } finally { setSaving(false); }
  };

  const header = <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">Admin</h2><p className="text-slate-500">Log in to manage parking slots.</p></div><span className="endpoint-badge">POST /api/admin/login · GET /api/admin/me</span></div>;

  if (!isAdmin) {
    return <section>{header}<Message message={message} /><form onSubmit={submitLogin} className="card max-w-xl space-y-4"><label className="block text-sm font-medium">Admin password<input className="field mt-1" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><button className="primary-button" disabled={saving}>{saving ? 'Logging in...' : 'Log in'}</button></form></section>;
  }

  return <section>{header}<Message message={message} /><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">Logged in as admin</span><button onClick={onLogout} className="text-button">Logout</button></div><div className="card"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-xl font-bold">Manage slots</h3><p className="text-sm text-slate-500">Add, rename, or remove available parking slots.</p></div><span className="endpoint-badge">POST, PUT, DELETE /api/slots</span></div><form onSubmit={addSlot} className="mb-6 max-w-md"><div className="flex gap-2"><input className="field" value={slotNumber} onChange={(event) => setSlotNumber(event.target.value)} placeholder="Slot number, e.g. A-01" required /><button className="primary-button" disabled={saving || !trimmedSlotNumber}>Add slot</button></div>{!trimmedSlotNumber && <p className="mt-2 text-sm text-slate-500">Enter a slot number.</p>}</form>{loading && <p className="text-slate-500">Loading slots...</p>}{error && <p className="text-red-600">{error}</p>}{!loading && !error && slots.length === 0 && <p className="empty-state">No parking slots yet.</p>}{!loading && !error && slots.length > 0 && <div className="overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-b bg-slate-50 text-slate-600"><tr><th className="px-4 py-3 font-semibold">Slot number</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Vehicle</th><th className="px-4 py-3 font-semibold">Actions</th></tr></thead><tbody>{slots.map((slot) => <tr key={slot._id} className="border-b last:border-0"><td className="px-4 py-3">{editingId === slot._id ? <input className="field" value={editingNumber} onChange={(event) => setEditingNumber(event.target.value)} /> : <span className="font-medium">{slot.slotNumber}</span>}</td><td className="px-4 py-3">{slot.status}</td><td className="px-4 py-3">{slot.vehicleNumber || '—'}</td><td className="px-4 py-3">{editingId === slot._id ? <div className="flex gap-2"><button onClick={() => saveEdit(slot._id)} className="secondary-button" disabled={saving}>Save</button><button onClick={() => setEditingId(null)} className="text-button">Cancel</button></div> : deleteConfirmId === slot._id ? <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-red-700">Delete this slot?</span><button onClick={() => removeSlot(slot._id)} className="text-button text-red-600" disabled={saving}>Confirm delete</button><button onClick={() => setDeleteConfirmId(null)} className="text-button">Cancel</button></div> : <div className="flex gap-2"><button onClick={() => { setEditingId(slot._id); setEditingNumber(slot.slotNumber); }} className="text-button">Edit</button>{slot.status === 'Available' ? <button onClick={() => setDeleteConfirmId(slot._id)} className="text-button text-red-600">Delete</button> : <span className="text-xs text-slate-400">Occupied slots cannot be deleted</span>}</div>}</td></tr>)}</tbody></table></div>}</div></section>;
};

export default Admin;
