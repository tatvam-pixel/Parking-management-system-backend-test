import { useState } from 'react';
import { exitParking } from '../api';
import Message from './Message';

const VehicleExit = ({ slots, refresh }) => {
  const [message, setMessage] = useState(null);
  const [exitingId, setExitingId] = useState(null);
  const occupiedSlots = slots.filter((slot) => slot.status === 'Occupied');
  const leave = async (slot) => { setExitingId(slot._id); setMessage(null); try { await exitParking(slot._id); await refresh(); setMessage({ type: 'success', text: `${slot.vehicleNumber} checked out successfully.` }); } catch (err) { setMessage({ type: 'error', text: err.message }); } finally { setExitingId(null); } };
  return <section><div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Vehicle Exit</h2><p className="text-slate-500">Check out vehicles currently parked.</p></div><span className="endpoint-badge">POST /api/parking/exit/:slotId</span></div><Message message={message} />{occupiedSlots.length === 0 ? <p className="empty-state">No vehicles are currently parked.</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{occupiedSlots.map((slot) => <article key={slot._id} className="rounded-xl border border-red-200 bg-red-50 p-5"><h3 className="text-lg font-bold">{slot.slotNumber}</h3><p className="mt-2 text-slate-700">{slot.vehicleNumber}</p><p className="text-sm text-slate-500">{slot.vehicleType}</p><button className="primary-button mt-5" onClick={() => leave(slot)} disabled={exitingId === slot._id}>{exitingId === slot._id ? 'Checking out...' : 'Exit vehicle'}</button></article>)}</div>}</section>;
};
export default VehicleExit;
