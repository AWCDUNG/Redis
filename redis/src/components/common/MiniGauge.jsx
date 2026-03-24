const MiniGauge = ({ label, value, max, color, icon }) => {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <div className="flex-1">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-[10px] text-slate-500 flex items-center gap-1">
          <span className="text-xs">{icon}</span>
          {label}
        </span>
        <span className="font-mono text-xs font-semibold" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: `${color}12` }}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${color}90, ${color})`,
            boxShadow: `0 0 8px ${color}40`,
          }}
        />
      </div>
    </div>
  );
};

export default MiniGauge;
