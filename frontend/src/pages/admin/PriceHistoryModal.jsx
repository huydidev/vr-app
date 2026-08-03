import { API_URL } from '../../config';
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/hooks/useAuth";

export default function PriceHistoryModal({ isOpen, onClose, product, onSuccess }) {
  const { token } = useAuth();
  const [giaNhap, setGiaNhap] = useState("");
  const [giaBan, setGiaBan] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [options, setOptions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError });
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    if (isOpen && product) {
      let dsPhanLoai = [];
      try {
        dsPhanLoai = typeof product.ds_phan_loai === 'string' ? JSON.parse(product.ds_phan_loai) : product.ds_phan_loai || [];
      } catch (e) {
        dsPhanLoai = [];
      }
      
      const parsedOptions = dsPhanLoai.map(pl => {
        return {
          label: [
            ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
            ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
            ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
          ].join(' - '),
          gia: pl.gia,
          gia_nhap: pl.gia_nhap
        };
      }).filter(opt => opt.label);
      
      setOptions(parsedOptions);
      setSelectedOption("");
      setGiaNhap(product.gia_nhap != null ? product.gia_nhap.toString() : "0");
      setGiaBan(product.gia != null ? product.gia.toString() : "0");
      fetchHistory();
    }
  }, [isOpen, product]);

  useEffect(() => {
    if (selectedOption === "") {
      setGiaNhap(product?.gia_nhap != null ? product.gia_nhap.toString() : "0");
      setGiaBan(product?.gia != null ? product.gia.toString() : "0");
    } else {
      const opt = options.find(o => o.label === selectedOption);
      if (opt) {
        setGiaNhap(opt.gia_nhap != null ? opt.gia_nhap.toString() : "0");
        setGiaBan(opt.gia != null ? opt.gia.toString() : "0");
      }
    }
  }, [selectedOption, product, options]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${product.id}/price-history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Lỗi tải lịch sử giá:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!giaBan) return;

    const newGiaNhap = parseInt(giaNhap, 10) || 0;
    const newGiaBan = parseInt(giaBan, 10);

    if (newGiaNhap === (product.gia_nhap || 0) && newGiaBan === product.gia) {
      showToast("Giá không có gì thay đổi so với giá hiện tại!", true);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${product.id}/price`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ gia_nhap: newGiaNhap, gia: newGiaBan, phan_loai_ten: selectedOption })
      });

      if (res.ok) {
        if (onSuccess) onSuccess();
        fetchHistory();
        if (selectedOption === "") {
          product.gia_nhap = newGiaNhap;
          product.gia = newGiaBan;
        } else {
          // Update in local state for immediate feedback if needed
          setOptions(prev => prev.map(opt => opt.label === selectedOption ? { ...opt, gia: newGiaBan, gia_nhap: newGiaNhap } : opt));
        }
        showToast('Cập nhật giá thành công!');
      } else {
        const err = await res.json();
        showToast(`Lỗi: ${err.message}`, true);
      }
    } catch (error) {
      console.error("Lỗi cập nhật giá:", error);
      showToast("Đã xảy ra lỗi hệ thống", true);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !product) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50 rounded-t-2xl">
          <div>
            <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">Quản lý Giá & Nhật ký</h2>
            <p className="text-slate-500 text-sm mt-1">Sản phẩm: <span className="font-mono text-slate-700">{product.id}</span> - {product.ten}</p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200" 
            title="Đóng"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        {/* Custom Toast Notification */}
        {toastMsg && (
          <div className={`absolute top-20 right-6 z-[9999] px-6 py-3 rounded-lg shadow-lg text-sm font-bold text-white flex items-center gap-2 transform transition-all duration-300 ${toastMsg.isError ? 'bg-red-500' : 'bg-emerald-500'}`}>
            {toastMsg.isError ? '❌' : '✅'} {toastMsg.msg}
          </div>
        )}

        <div className="overflow-y-auto p-6 flex flex-col gap-8">
          
          {/* Khu vực sửa giá nhanh */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
            <h3 className="text-sm font-bold text-[#1e3a8a] mb-4 uppercase">
              Cập nhật giá sản phẩm
            </h3>
            <form onSubmit={handleSave} className="flex gap-4 items-end flex-wrap">
              {options.length > 0 && (
                <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cấu hình / Tùy chọn</label>
                  <select
                    value={selectedOption}
                    onChange={(e) => setSelectedOption(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] transition-all text-slate-800 text-sm font-medium"
                  >
                    <option value="">Giá mặc định (Gốc)</option>
                    {options.map((opt, i) => (
                      <option key={i} value={opt.label}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex-1 min-w-[150px] flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Giá Vốn / Nhập (VNĐ)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₫</span>
                  <input 
                    type="number" 
                    value={giaNhap}
                    onChange={(e) => setGiaNhap(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono font-bold text-slate-800 text-base"
                    placeholder="VD: 10000000"
                  />
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Giá Bán Mới (VNĐ)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₫</span>
                  <input 
                    type="number" 
                    value={giaBan}
                    onChange={(e) => setGiaBan(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono font-bold text-slate-800 text-base"
                    placeholder="VD: 15000000"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={saving || (parseInt(giaNhap,10) === (product.gia_nhap || 0) && parseInt(giaBan,10) === product.gia)}
                className="px-6 py-2.5 bg-[#1e3a8a] hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold rounded-lg shadow-sm transition-all h-[46px] whitespace-nowrap"
              >
                {saving ? 'Đang lưu...' : 'Lưu Giá Mới'}
              </button>
            </form>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 mb-4 uppercase">
              Nhật ký thay đổi giá
            </h3>
          {loading ? (
            <div className="text-center py-8 text-slate-400 text-sm">Đang tải lịch sử...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-slate-500 text-sm font-medium">Sản phẩm này chưa từng thay đổi giá.</p>
              <p className="text-slate-400 text-xs mt-1">Lịch sử sẽ xuất hiện khi bạn cập nhật giá mới.</p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Thời gian</th>
                    <th className="px-4 py-3 font-medium border-l border-slate-200">Cấu hình</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">Giá Vốn (Cũ → Mới)</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">Giá Bán (Cũ → Mới)</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">Lợi Nhuận Thực</th>
                    <th className="px-4 py-3 font-medium border-l border-slate-200">Người đổi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => {
                    const profitOld = item.gia_ban_cu - item.gia_nhap_cu;
                    const profitNew = item.gia_ban_moi - item.gia_nhap_moi;
                    
                    return (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                          {new Date(item.thoi_gian).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-4 py-3 text-slate-700 font-medium text-xs border-l border-slate-100">
                          {item.phan_loai_ten || <span className="text-slate-400 italic">Mặc định</span>}
                        </td>
                        <td className="px-4 py-3 text-right border-l border-slate-100">
                          <div className="flex flex-col gap-0.5 items-end">
                            <span className="text-slate-400 line-through text-xs">{item.gia_nhap_cu.toLocaleString('vi-VN')} đ</span>
                            <span className="text-orange-600 font-bold">{item.gia_nhap_moi.toLocaleString('vi-VN')} đ</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right border-l border-slate-100">
                          <div className="flex flex-col gap-0.5 items-end">
                            <span className="text-slate-400 line-through text-xs">{item.gia_ban_cu.toLocaleString('vi-VN')} đ</span>
                            <span className="text-[#1e3a8a] font-bold">{item.gia_ban_moi.toLocaleString('vi-VN')} đ</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right border-l border-slate-100">
                          <div className="flex flex-col gap-0.5 items-end">
                            <span className="text-slate-400 line-through text-xs">{profitOld.toLocaleString('vi-VN')} đ</span>
                            <span className="text-emerald-600 font-bold">{profitNew.toLocaleString('vi-VN')} đ</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs border-l border-slate-100">
                          {item.nguoi_doi || 'Admin'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
