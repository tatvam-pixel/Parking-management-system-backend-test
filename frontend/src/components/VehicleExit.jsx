import { useState } from 'react';
import { exitParking } from '../api';
import Message from './Message';

const VehicleExit = ({ slots, records, token, role, refresh, onLoginNeeded, onUnauthorized }) => {
  const [message, setMessage] = useState(null);
  const [exitingId, setExitingId] = useState(null);
  if (!token) return <section><h2 className="text-2xl font-bold">Vehicle Exit</h2><p className="empty-state mt-6">Log in to exit a vehicle. <button onClick={onLoginNeeded} className="text-button">Go to Account</button></p></section>;
  const activeSlotIds = new Set(records.filter((record) => record.status === 'Active').map((record) => record.slot?._id || record.slot));
  const occupiedSlots = slots.filter((slot) => slot.status === 'Occupied' && (role === 'admin' || activeSlotIds.has(slot._id)));
  const leave = async (slot) => { setExitingId(slot._id); setMessage(null); try { await exitParking(slot._id, token); await refresh(); setMessage({ type: 'success', text: 'Vehicle checked out successfully.' }); } catch (error) { if (error.status === 401) onUnauthorized(); setMessage({ type: 'error', text: error.status === 401 ? 'Session expired, please log in again' : error.message }); } finally { setExitingId(null); } };
  return <section><div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Vehicle Exit</h2><p className="text-slate-500">{role === 'admin' ? 'Force exit any occupied slot.' : 'Exit your own parked vehicles.'}</p></div><span className="endpoint-badge">POST /api/parking/exit/:slotId</span></div><Message message={message} />{occupiedSlots.length === 0 ? <p className="empty-state">No vehicles available to exit.</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{occupiedSlots.map((slot) => <article key={slot._id} className="rounded-xl border border-red-200 bg-red-50 p-5"><h3 className="text-lg font-bold">{slot.slotNumber}</h3><p className="mt-2 text-slate-700">{slot.vehicleNumber || 'Occupied'}</p><button className="primary-button mt-5" onClick={() => leave(slot)} disabled={exitingId === slot._id}>{role === 'admin' ? 'Force exit' : 'Exit vehicle'}</button></article>)}</div>}</section>;
};
export default VehicleExit;
