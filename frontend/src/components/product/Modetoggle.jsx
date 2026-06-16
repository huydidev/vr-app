const MODES = [
  { key: "image", label: "Ảnh" },
  { key: "3d", label: "Xem 3D" },
  { key: "ar", label: "Thử trong phòng" },
];

export default function ModeToggle({ mode, onChange }) {
  return (
    <div className="flex gap-2">
      {MODES.map(({ key, label }) => {
        const isActive = mode === key;
        const isAR = key === "ar";

        const activeClass = isAR
          ? "bg-amber-800 text-white border-amber-800"
          : "bg-slate-900 text-white border-slate-900";

        const inactiveClass =
          "bg-white text-slate-600 border-slate-200 hover:bg-slate-50";

        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors
              ${isActive ? activeClass : inactiveClass}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
