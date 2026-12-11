import { useEffect, useState } from 'react';
import { getAdminMe, getHealth, getRecords, getSlots, getStats } from './api';
import Admin from './components/Admin';
import Dashboard from './components/Dashboard';
import History from './components/History';
import Slots from './components/Slots';
import VehicleEntry from './components/VehicleEntry';
import VehicleExit from './components/VehicleExit';

const tabs = ['Dashboard', 'Slots', 'Vehicle Entry', 'Vehicle Exit', 'History', 'Admin'];

const App = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [health, setHealth] = useState({ loading: true, error: false });
  const [stats, setStats] = useState({ data: null, loading: true, error: '' });
  const [slots, setSlots] = useState({ data: [], loading: true, error: '' });
  const [records, setRecords] = useState({ data: [], loading: true, error: '' });
  const [adminToken, setAdminToken] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const loadStats = async () => { setStats((old) => ({ ...old, loading: true, error: '' })); try { setStats({ data: await getStats(), loading: false, error: '' }); } catch (error) { setStats({ data: null, loading: false, error: error.message }); } };
  const loadSlots = async () => { setSlots((old) => ({ ...old, loading: true, error: '' })); try { setSlots({ data: await getSlots(), loading: false, error: '' }); } catch (error) { setSlots({ data: [], loading: false, error: error.message }); } };
  const loadRecords = async () => { setRecords((old) => ({ ...old, loading: true, error: '' })); try { setRecords({ data: await getRecords(), loading: false, error: '' }); } catch (error) { setRecords({ data: [], loading: false, error: error.message }); } };
  const refreshParkingData = async () => { await Promise.all([loadStats(), loadSlots(), loadRecords()]); };

  const logout = () => { sessionStorage.removeItem('adminToken'); setAdminToken(null); setIsAdmin(false); };
  const login = (token) => { setAdminToken(token); setIsAdmin(true); };

  useEffect(() => {
    const savedToken = sessionStorage.getItem('adminToken');
    if (savedToken) {
      getAdminMe(savedToken).then(() => { setAdminToken(savedToken); setIsAdmin(true); }).catch((error) => { if (error.status === 401) sessionStorage.removeItem('adminToken'); });
    }
    getHealth().then(() => setHealth({ loading: false, error: false })).catch(() => setHealth({ loading: false, error: true }));
    refreshParkingData();
  }, []);

  const content = {
    Dashboard: <Dashboard stats={stats.data} loading={stats.loading} error={stats.error} />,
    Slots: <Slots slots={slots.data} loading={slots.loading} error={slots.error} />,
    'Vehicle Entry': <VehicleEntry slots={slots.data} refresh={refreshParkingData} />,
    'Vehicle Exit': <VehicleExit slots={slots.data} refresh={refreshParkingData} />,
    History: <History records={records.data} loading={records.loading} error={records.error} />,
    Admin: <Admin isAdmin={isAdmin} token={adminToken} slots={slots.data} loading={slots.loading} error={slots.error} refreshSlots={loadSlots} onLogin={login} onLogout={logout} onUnauthorized={logout} />
  };

  return <div className="min-h-screen bg-slate-50 text-slate-900"><header className="border-b bg-white"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5"><div><h1 className="text-2xl font-bold text-blue-700">ParkFlow</h1><p className="text-sm text-slate-500">Parking Slot Management</p></div><div className="flex items-center gap-2">{isAdmin && <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">Logged in as admin</span>}<span className={`rounded-full px-3 py-1 text-sm font-medium ${health.loading ? 'bg-slate-100 text-slate-600' : health.error ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{health.loading ? 'Checking API...' : health.error ? 'API unavailable' : 'API connected'}</span></div></div><nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4"><div className="flex min-w-max gap-1">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={`border-b-2 px-4 py-3 text-sm font-medium ${activeTab === tab ? 'border-blue-700 text-blue-700' : 'border-transparent text-slate-500 hover:text-blue-700'}`}>{tab}</button>)}</div></nav></header><main className="mx-auto max-w-6xl px-4 py-8">{content[activeTab]}</main></div>;
};

export default App;
