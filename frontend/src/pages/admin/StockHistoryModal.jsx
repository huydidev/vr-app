import { API_URL } from '../../config';
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/hooks/useAuth";

export default function StockHistoryModal({ isOpen, onClose, productId, productName }) {
  const { token } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && productId) {
      fetchHistory();
    }
  }, [isOpen, productId]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${productId}/stock-history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (error) {
      console.error("Lỗi tải lịch sử nhập hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (historyId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa lịch sử này? Số lượng tồn kho sẽ bị trừ đi số lượng còn lại của lô hàng này.")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/products/${productId}/stock-history/${historyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Xóa thành công! Vui lòng tải lại trang (F5) để thấy số lượng tồn kho mới nhất.");
        fetchHistory();
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
        setLoading(false);
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi hệ thống khi xóa");
      setLoading(false);
    }
  };

  if (!isOpen || !productId) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50 rounded-t-2xl shrink-0">
          <div>
            <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">Nhật ký Nhập kho</h2>
            <p className="text-slate-500 text-sm mt-1">Sản phẩm: <span className="font-mono text-slate-700">{productId}</span> - {productName}</p>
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
        
        <div className="overflow-y-auto p-6 flex flex-col gap-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-4 uppercase">
              Lịch sử nhập hàng
            </h3>
          {loading ? (
            <div className="text-center py-8 text-slate-400 text-sm">Đang tải lịch sử...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-slate-500 text-sm font-medium">Sản phẩm này chưa từng có lịch sử nhập thêm kho riêng lẻ.</p>
            </div>
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">Thời gian</th>
                    <th className="px-4 py-3 font-medium border-l border-slate-200">Cấu hình</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">Giá Nhập</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">SL Nhập</th>
                    <th className="px-4 py-3 font-medium text-right border-l border-slate-200">Còn lại</th>
                    <th className="px-4 py-3 font-medium border-l border-slate-200">Người thao tác</th>
                    <th className="px-4 py-3 font-medium text-center border-l border-slate-200 w-20">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                        {new Date(item.thoi_gian).toLocaleString('vi-VN')}
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium text-xs border-l border-slate-100">
                        {item.phan_loai_ten || <span className="text-slate-400 italic">Mặc định</span>}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-medium text-[#1e3a8a] border-l border-slate-100">
                        {item.gia_nhap?.toLocaleString('vi-VN')} đ
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600 border-l border-slate-100">
                        +{item.so_luong_nhap}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-700 border-l border-slate-100">
                        {item.so_luong_con_lai}
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs border-l border-slate-100">
                        {item.nguoi_nhap || 'Admin'}
                      </td>
                      <td className="px-4 py-3 text-center border-l border-slate-100">
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-500 hover:text-red-700 font-medium text-xs bg-red-50 hover:bg-red-100 px-2 py-1 rounded transition-colors"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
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
