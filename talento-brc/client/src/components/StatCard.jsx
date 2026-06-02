const StatCard = ({ label, value, hint, icon, color = 'brand' }) => {
  const colorMap = {
    brand:  { bg: 'bg-brandLight',   text: 'text-brand' },
    accent: { bg: 'bg-accentLight',  text: 'text-accent' },
    purple: { bg: 'bg-purple-50',    text: 'text-purple-600' },
    green:  { bg: 'bg-emerald-50',   text: 'text-emerald-600' },
  };
  const c = colorMap[color] || colorMap.brand;

  return (
    <div className="panel p-5 transition-all duration-200 hover:shadow-md flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-ink">{value}</p>
        </div>
        {icon && (
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${c.bg} ${c.text}`}>
            {icon}
          </div>
        )}
      </div>
      {hint && <p className="mt-3 text-sm text-slate-500 font-medium">{hint}</p>}
    </div>
  );
};

export default StatCard;
