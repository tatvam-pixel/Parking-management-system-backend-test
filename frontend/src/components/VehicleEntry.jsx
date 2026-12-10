import { useState } from 'react';
import { enterParking } from '../api';
import Message from './Message';

const VehicleEntry = ({ slots, refresh }) => {
  const availableSlots = slots.filter((slot) => slot.status === 'Available');
  const [form, setForm] = useState({ slotId: '', vehicleNumber: '', vehicleType: 'Car' });
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const submit = async (event) => { event.preventDefault(); setSaving(true); setMessage(null); try { await enterParking(form); setForm({ slotId: '', vehicleNumber: '', vehicleType: 'Car' }); await refresh(); setMessage({ type: 'success', text: 'Vehicle checked in successfully.' }); } catch (err) { setMessage({ type: 'error', text: err.message }); } finally { setSaving(false); } };
  return <section><div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Vehicle Entry</h2><p className="text-slate-500">Assign an available parking slot.</p></div><span className="endpoint-badge">POST /api/parking/entry</span></div><Message message={message} /><form onSubmit={submit} className="card max-w-xl space-y-4"><label className="block text-sm font-medium">Available slot<select className="field mt-1" value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })} required><option value="">Select a slot</option>{availableSlots.map((slot) => <option key={slot._id} value={slot._id}>{slot.slotNumber}</option>)}</select></label><label className="block text-sm font-medium">Vehicle number<input className="field mt-1" value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} placeholder="KA 01 AB 1234" required /></label><label className="block text-sm font-medium">Vehicle type<select className="field mt-1" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}><option>Car</option><option>Bike</option><option>Truck</option></select></label><button className="primary-button" disabled={saving || availableSlots.length === 0}>{saving ? 'Checking in...' : 'Check in vehicle'}</button>{availableSlots.length === 0 && <p className="text-sm text-amber-700">No available slots right now.</p>}</form></section>;
};
export default VehicleEntry;
