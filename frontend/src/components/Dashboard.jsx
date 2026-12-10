const Dashboard = ({ stats, loading, error }) => {
  const cards = [
    ['Total Slots', stats?.total ?? 0, 'bg-blue-50 text-blue-700'],
    ['Available', stats?.available ?? 0, 'bg-green-50 text-green-700'],
    ['Occupied', stats?.occupied ?? 0, 'bg-red-50 text-red-700']
  ];
  return (
    <section>
      <div className="mb-6 flex items-center justify-between"><div><h2 className="text-2xl font-bold">Dashboard</h2><p className="text-slate-500">A quick view of your parking facility.</p></div><span className="endpoint-badge">GET /api/stats</span></div>
      {loading && <p className="text-slate-500">Loading statistics...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && <div className="grid gap-4 sm:grid-cols-3">{cards.map(([label, value, color]) => <article key={label} className={`rounded-xl p-6 ${color}`}><p className="text-sm font-medium">{label}</p><p className="mt-2 text-4xl font-bold">{value}</p></article>)}</div>}
    </section>
  );
};
export default Dashboard;
