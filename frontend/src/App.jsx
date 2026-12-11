import { useEffect, useState } from 'react';
import { getAuthMe, getHealth, getRecords, getSlots, getStats } from './api';
import Account from './components/Account';
import Admin from './components/Admin';
import Dashboard from './components/Dashboard';
import History from './components/History';
import Slots from './components/Slots';
import VehicleEntry from './components/VehicleEntry';
import VehicleExit from './components/VehicleExit';

const tabs = ['Dashboard', 'Slots', 'Vehicle Entry', 'Vehicle Exit', 'History', 'Account', 'Admin'];

const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [session, setSession] = useState(null);
  const [health, setHealth] = useState({ loading: true, error: false });
  const [stats, setStats] = useState({ data: null, loading: true, error: '' });
  const [slots, setSlots] = useState({ data: [], loading: true, error: '' });
  const [records, setRecords] = useState({ data: [], loading: false, error: '' });

  const logout = () => { sessionStorage.removeItem('authToken'); setSession(null); };
  const login = (token, user) => { sessionStorage.setItem('authToken', token); setSession({ token, user }); };
  const loadSlots = async (token = session?.token) => { try { setSlots({ data: await getSlots(token), loading: false, error: '' }); } catch (error) { setSlots({ data: [], loading: false, error: error.message }); } };
  const loadStats = async () => { try { setStats({ data: await getStats(), loading: false, error: '' }); } catch (error) { setStats({ data: null, loading: false, error: error.message }); } };
  const loadRecords = async (token = session?.token) => { if (!token) return setRecords({ data: [], loading: false, error: '' }); try { setRecords({ data: await getRecords(token), loading: false, error: '' }); } catch (error) { if (error.status === 401) logout(); setRecords({ data: [], loading: false, error: error.message }); } };
  const refreshParking = async () => { await Promise.all([loadSlots(), loadStats(), session ? loadRecords() : Promise.resolve()]); };

  useEffect(() => { getHealth().then(() => setHealth({ loading: false, error: false })).catch(() => setHealth({ loading: false, error: true })); loadStats(); const token = sessionStorage.getItem('authToken'); if (!token) { loadSlots(); return; } getAuthMe(token).then((data) => { const user = data.user || { name: 'admin', email: '', role: 'admin' }; login(token, user); loadSlots(token); loadRecords(token); }).catch(() => { sessionStorage.removeItem('authToken'); loadSlots(); }); }, []);
  useEffect(() => { loadSlots(); if (session) loadRecords(); }, [session?.token]);

  const onUnauthorized = () => { logout(); setActiveTab('Account'); };
  const content = {
    Dashboard: <Dashboard stats={stats.data} loading={stats.loading} error={stats.error} />,
    Slots: <Slots slots={slots.data} loading={slots.loading} error={slots.error} />,
    'Vehicle Entry': <VehicleEntry slots={slots.data} refresh={refreshParking} token={session?.token} onLoginNeeded={() => setActiveTab('Account')} onUnauthorized={onUnauthorized} />,
    'Vehicle Exit': <VehicleExit slots={slots.data} records={records.data} token={session?.token} role={session?.user.role} refresh={refreshParking} onLoginNeeded={() => setActiveTab('Account')} onUnauthorized={onUnauthorized} />,
    History: <History records={records.data} loading={records.loading} error={records.error} session={session} onLoginNeeded={() => setActiveTab('Account')} />,
    Account: <Account session={session} onLogin={login} onLogout={logout} />,
    Admin: <Admin isAdmin={session?.user.role === 'admin'} token={session?.token} slots={slots.data} loading={slots.loading} error={slots.error} refreshSlots={loadSlots} onLogin={(token) => login(token, { name: 'admin', email: '', role: 'admin' })} onLogout={logout} onUnauthorized={onUnauthorized} />
  };
  return <div className="min-h-screen bg-slate-50 text-slate-900"><header className="border-b bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5"><div><h1 className="text-2xl font-bold text-blue-700">ParkFlow</h1><p className="text-sm text-slate-500">Parking Slot Management</p></div><div className="flex gap-2">{session && <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">Logged in as {session.user.name}</span>}<span className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">{health.loading ? 'Checking API...' : health.error ? 'API unavailable' : 'API connected'}</span></div></div><nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4"><div className="flex min-w-max gap-1">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-4 py-3 text-sm font-medium ${activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-500'}`}>{tab}</button>)}</div></nav></header><main className="mx-auto max-w-6xl px-4 py-8">{content[activeTab]}</main></div>;
};
export default App;
