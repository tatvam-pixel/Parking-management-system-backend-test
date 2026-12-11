import { useState } from 'react';
import { enterParking } from '../api';
import Message from './Message';

const VehicleEntry = ({ slots, refresh, token, onLoginNeeded, onUnauthorized }) => {
  const availableSlots = slots.filter((slot) => slot.status === 'Available');
  const [form, setForm] = useState({ slotId: '', vehicleNumber: '', vehicleType: 'Car' });
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  if (!token) return <section><h2 className="text-2xl font-bold">Vehicle Entry</h2><p className="empty-state mt-6">Log in to park a vehicle. <button onClick={onLoginNeeded} className="text-button">Go to Account</button></p></section>;
  const submit = async (event) => { event.preventDefault(); setSaving(true); setMessage(null); try { const data = await enterParking({ ...form, vehicleNumber: form.vehicleNumber.trim() }, token); setForm({ slotId: '', vehicleNumber: '', vehicleType: 'Car' }); await refresh(); setMessage({ type: 'success', text: `Vehicle ${data.record.vehicleNumber} checked in successfully.` }); } catch (error) { if (error.status === 401) onUnauthorized(); setMessage({ type: 'error', text: error.status === 401 ? 'Session expired, please log in again' : error.message }); } finally { setSaving(false); } };
  return <section><div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Vehicle Entry</h2><p className="text-slate-500">Assign an available parking slot.</p></div><span className="endpoint-badge">POST /api/parking/entry</span></div><Message message={message} /><form onSubmit={submit} className="card max-w-xl space-y-4"><label className="block text-sm font-medium">Available slot<select className="field mt-1" value={form.slotId} onChange={(event) => setForm({ ...form, slotId: event.target.value })} required><option value="">Select a slot</option>{availableSlots.map((slot) => <option key={slot._id} value={slot._id}>{slot.slotNumber}</option>)}</select></label><label className="block text-sm font-medium">Vehicle number<input className="field mt-1" value={form.vehicleNumber} onChange={(event) => setForm({ ...form, vehicleNumber: event.target.value })} required /></label><label className="block text-sm font-medium">Vehicle type<select className="field mt-1" value={form.vehicleType} onChange={(event) => setForm({ ...form, vehicleType: event.target.value })}><option>Car</option><option>Bike</option><option>Truck</option></select></label><button className="primary-button" disabled={saving || availableSlots.length === 0}>Check in vehicle</button></form></section>;
};
export default VehicleEntry;
