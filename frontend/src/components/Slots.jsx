import { useState } from 'react';
import { createSlot, deleteSlot, updateSlot } from '../api';
import Message from './Message';

const Slots = ({ slots, loading, error, refresh }) => {
  const [slotNumber, setSlotNumber] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingNumber, setEditingNumber] = useState('');
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const showError = (err) => setMessage({ type: 'error', text: err.message });

  const addSlot = async (event) => { event.preventDefault(); setSaving(true); setMessage(null); try { await createSlot(slotNumber); setSlotNumber(''); await refresh(); setMessage({ type: 'success', text: 'Slot added successfully.' }); } catch (err) { showError(err); } finally { setSaving(false); } };
  const saveEdit = async (id) => { setSaving(true); setMessage(null); try { await updateSlot(id, editingNumber); setEditingId(null); await refresh(); setMessage({ type: 'success', text: 'Slot updated successfully.' }); } catch (err) { showError(err); } finally { setSaving(false); } };
  const removeSlot = async (id) => { if (!window.confirm('Delete this parking slot?')) return; setSaving(true); setMessage(null); try { await deleteSlot(id); await refresh(); setMessage({ type: 'success', text: 'Slot deleted successfully.' }); } catch (err) { showError(err); } finally { setSaving(false); } };

  return <section><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">Parking Slots</h2><p className="text-slate-500">Add, update, and manage every slot.</p></div><span className="endpoint-badge">GET, POST, PUT, DELETE /api/slots</span></div><Message message={message} /><form onSubmit={addSlot} className="mb-6 flex max-w-md gap-2"><input className="field" value={slotNumber} onChange={(e) => setSlotNumber(e.target.value)} placeholder="Slot number, e.g. A-01" required /><button className="primary-button" disabled={saving}>Add slot</button></form>{loading && <p className="text-slate-500">Loading slots...</p>}{error && <p className="text-red-600">{error}</p>}{!loading && !error && slots.length === 0 && <p className="empty-state">No parking slots yet. Add your first one above.</p>}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{slots.map((slot) => <article key={slot._id} className={`rounded-xl border p-5 ${slot.status === 'Available' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}><div className="flex items-start justify-between gap-2">{editingId === slot._id ? <input className="field" value={editingNumber} onChange={(e) => setEditingNumber(e.target.value)} /> : <h3 className="text-lg font-bold">{slot.slotNumber}</h3>}<span className={`rounded-full px-2 py-1 text-xs font-semibold ${slot.status === 'Available' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{slot.status}</span></div>{slot.status === 'Occupied' && <p className="mt-3 text-sm text-slate-600">{slot.vehicleNumber} · {slot.vehicleType}</p>}<div className="mt-5 flex gap-2">{editingId === slot._id ? <><button onClick={() => saveEdit(slot._id)} className="secondary-button" disabled={saving}>Save</button><button onClick={() => setEditingId(null)} className="text-button">Cancel</button></> : <><button onClick={() => { setEditingId(slot._id); setEditingNumber(slot.slotNumber); }} className="text-button">Edit</button><button onClick={() => removeSlot(slot._id)} className="text-button text-red-600" disabled={saving}>Delete</button></>}</div></article>)}</div></section>;
};
export default Slots;
