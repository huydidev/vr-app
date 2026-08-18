import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function AddStockModal({ isOpen, onClose, optionName, optionsList = [], onSave, isSaving }) {
  const [soLuong, setSoLuong] = useState("");
  const [giaNhap, setGiaNhap] = useState("");
  const [selectedOption, setSelectedOption] = useState(optionName || "");

  useEffect(() => {
    if (isOpen) {
      setSoLuong("");
      setGiaNhap("");
      setSelectedOption(optionName || (optionsList && optionsList.length > 0 ? optionsList[0] : ""));
    }
  }, [isOpen, optionName, optionsList]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(soLuong, 10);
    const cost = parseInt(giaNhap, 10);
    if (isNaN(qty) || qty <= 0) {
      alert("Số lượng nhập không hợp lệ!");
      return;
    }
    if (isNaN(cost) || cost < 0) {
      alert("Giá nhập không hợp lệ!");
      return;
    }
    onSave(qty, cost, selectedOption);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50 rounded-t-2xl">
          <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">Nhập thêm hàng</h2>
          <button 
            type="button" 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-6">
          {optionsList && optionsList.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Chọn Cấu hình (Option) *</label>
              <select
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-slate-800 font-medium"
              >
                {optionsList.map((opt, idx) => (
                  <option key={idx} value={opt}>{opt}</option>
                ))}
              </select>
              <p className="text-xs text-slate-500">Mã cá thể serial sẽ được tự động gắn cho Option này.</p>
            </div>
          ) : (
            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
              <p className="text-sm text-slate-500 font-medium mb-1">Cấu hình đang nhập:</p>
              <p className="text-base font-bold text-[#1e3a8a]">{selectedOption || "Mặc định (Sản phẩm gốc)"}</p>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Số lượng nhập *</label>
            <input 
              type="number"
              required
              min="1"
              value={soLuong}
              onChange={(e) => setSoLuong(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] transition-all text-slate-800 font-medium"
              placeholder="VD: 50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Giá nhập đợt này (VNĐ) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₫</span>
              <input 
                type="number"
                required
                min="0"
                value={giaNhap}
                onChange={(e) => setGiaNhap(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] transition-all text-slate-800 font-mono font-bold"
                placeholder="VD: 100000"
              />
            </div>
            <p className="text-xs text-slate-500 mt-1">Giá này sẽ được lưu cho lô hàng này và tự động áp dụng FIFO khi khách mua.</p>
          </div>

          <div className="mt-2 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors"
            >
              Hủy
            </button>
            <button 
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-[#1e3a8a] hover:bg-blue-800 disabled:bg-slate-400 text-white font-bold rounded-lg shadow-sm transition-all flex items-center gap-2"
            >
              {isSaving ? "Đang lưu..." : "Xác nhận nhập"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
