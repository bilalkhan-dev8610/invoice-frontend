const StatCard = ({ label, value, icon: Icon, color = 'blue' }) => {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  };
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
        <Icon size={22} weight="duotone" />
      </div>
      <div>
        <p className="text-xs font-semibold text-surface-400 uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-surface-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
