const MODES = [
  { key: "image", label: "Ảnh" },
  // { key: "3d", label: "Xem 3D" }, // Ẩn nút xem 3D theo yêu cầu
  { key: "ar", label: "Thử trong không gian thực" },
];

export default function ModeToggle({ mode, onChange }) {
  return (
    <div className="flex gap-2">
      {MODES.map(({ key, label }) => {
        const isActive = mode === key;
        const isAR = key === "ar";

        const activeClass = "border-[#1e3a8a] text-[#1e3a8a] bg-blue-50";
        const inactiveClass = "border-gray-200 text-gray-500 hover:border-[#1e3a8a] hover:text-[#1e3a8a]";

        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`px-4 py-2 text-sm font-medium border-2 rounded-lg transition-colors shadow-sm
              ${isActive ? activeClass : inactiveClass}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
