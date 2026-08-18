import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import { btn } from "../../theme";
import InvoiceModal from "../../components/support/InvoiceModal";

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders/my-orders`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error("Lỗi tải đơn hàng:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, navigate]);

  const getStatusText = (status) => {
    switch (status) {
      case 1: return <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">Chờ xác nhận</span>;
      case 2: return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">Đang giao</span>;
      case 3: return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Hoàn tất</span>;
      case 4: return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">Đã hủy</span>;
      default: return <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-sm font-medium">Không rõ</span>;
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600">Đang tải lịch sử đơn hàng...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Lịch sử Đơn hàng</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-lg text-slate-500 mb-6">Bạn chưa có đơn hàng nào.</p>
          <Link to="/san-pham" className={`${btn.primary} px-6 py-3`}>
            Khám phá sản phẩm ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
                <div>
                  <p className="text-sm text-slate-500">Mã đơn hàng</p>
                  <p className="font-medium text-slate-800">{order.id.split('-')[0].toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Ngày đặt</p>
                  <p className="font-medium text-slate-800">
                    {new Date(order.thoi_gian_tao).toLocaleDateString('vi-VN', {
                      year: 'numeric', month: 'long', day: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Tổng tiền</p>
                  <p className="font-bold text-blue-700">{order.tong_tien.toLocaleString('vi-VN')} ₫</p>
                </div>
                <div>
                  {getStatusText(order.trang_thai)}
                </div>
                <div className="ml-auto">
                  <button 
                    onClick={() => { setSelectedOrder(order); setIsInvoiceOpen(true); }}
                    className="px-4 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Xem Hóa Đơn
                  </button>
                </div>
              </div>
              
              <div className="p-4">
                <div className="space-y-4">
                  {order.items?.map((item) => (
                    <div key={item.san_pham_id} className="flex gap-4">
                      <img 
                        src={item.hinh_anh_url ? (item.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${item.hinh_anh_url}` : item.hinh_anh_url) : '/placeholder.png'} 
                        alt={item.ten} 
                        className="w-20 h-20 object-cover rounded-lg bg-slate-100 border border-slate-200"
                        onError={(e) => { e.target.src = '/placeholder.png'; e.target.onerror = null; }}
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800 line-clamp-2">{item.ten}</h4>
                        <div className="flex justify-between items-center mt-2 text-sm text-slate-600">
                          <span>Số lượng: {item.so_luong}</span>
                          <span className="font-medium">Giá lúc mua: {item.gia_luc_mua.toLocaleString('vi-VN')} ₫</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 border-t border-slate-200">
                <h4 className="font-semibold text-slate-700 mb-2 text-sm uppercase">Thông tin giao hàng</h4>
                <p className="text-sm text-slate-600"><span className="font-medium">{order.nguoi_nhan}</span> - {order.so_dien_thoai}</p>
                <p className="text-sm text-slate-600 mt-1">{[order.so_nha_ten_duong, order.phuong_xa, order.quan_huyen, order.tinh_thanh].filter(Boolean).join(', ')}</p>
                <p className="text-sm text-slate-600 mt-1">
                  Phương thức thanh toán: <span className="font-medium">{order.phuong_thuc_thanh_toan === 1 ? 'COD (Thanh toán khi nhận hàng)' : 'Chuyển khoản'}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <InvoiceModal 
          isOpen={isInvoiceOpen} 
          onClose={() => setIsInvoiceOpen(false)} 
          order={selectedOrder} 
        />
      )}
    </div>
  );
}
