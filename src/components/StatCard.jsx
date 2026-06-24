export default function StatCard({ label, value, icon: Icon, accent = 'felt' }) {
  const accents = {
    felt: 'bg-felt/10 text-felt',
    red: 'bg-ball-red/10 text-ball-red',
    blue: 'bg-ball-blue/10 text-ball-blue',
    amber: 'bg-amber-100 text-amber-600',
  };
  return (
    <div className="card flex items-center gap-3">
      {Icon && (
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accents[accent]}`}>
          <Icon size={22} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-2xl font-extrabold leading-tight text-felt-dark">{value}</p>
        <p className="truncate text-xs font-medium text-gray-500">{label}</p>
      </div>
    </div>
  );
}
