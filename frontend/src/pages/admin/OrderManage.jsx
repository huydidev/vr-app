import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

export default function OrderManage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const { token } = useAuth();

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error('Lỗi lấy đơn hàng:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ trang_thai: parseInt(newStatus, 10) })
      });

      if (res.ok) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, trang_thai: parseInt(newStatus, 10) } : o));
      } else {
        alert('Cập nhật trạng thái thất bại');
      }
    } catch (error) {
      console.error('Lỗi đổi trạng thái:', error);
    }
  };

  const openOrderDetail = async (orderId) => {
    setSelectedOrder(orderId);
    setLoadingDetail(true);
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setOrderDetail(data);
      } else {
        alert('Không thể tải chi tiết đơn hàng');
        setSelectedOrder(null);
      }
    } catch (error) {
      console.error('Lỗi lấy chi tiết:', error);
      setSelectedOrder(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 1: return 'bg-amber-100 text-amber-800 border-amber-200';
      case 2: return 'bg-blue-100 text-blue-800 border-blue-200';
      case 3: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 4: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 1: return 'Chờ xác nhận';
      case 2: return 'Đang giao hàng';
      case 3: return 'Hoàn tất';
      case 4: return 'Đã hủy';
      default: return 'Không xác định';
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600">Đang tải danh sách đơn hàng...</div>;

  const filteredOrders = statusFilter === 'all' ? orders : orders.filter(o => o.trang_thai === parseInt(statusFilter, 10));

  const counts = {
    all: orders.length,
    1: orders.filter(o => o.trang_thai === 1).length,
    2: orders.filter(o => o.trang_thai === 2).length,
    3: orders.filter(o => o.trang_thai === 3).length,
    4: orders.filter(o => o.trang_thai === 4).length
  };

  const tabs = [
    { value: 'all', label: 'Tất cả' },
    { value: '1', label: 'Chờ xác nhận' },
    { value: '2', label: 'Đang giao' },
    { value: '3', label: 'Hoàn tất' },
    { value: '4', label: 'Đã hủy' }
  ];

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">

      <div className="flex gap-2 overflow-x-auto mb-4 pb-2 no-scrollbar">
        {tabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${
              statusFilter === tab.value 
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
            }`}
          >
            {tab.label}
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              statusFilter === tab.value 
                ? 'bg-white/20 text-white' 
                : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
            }`}>
              {counts[tab.value]}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-170px)]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-4 py-3 font-medium">Mã đơn</th>
                <th className="px-4 py-3 font-medium">Khách hàng</th>
                <th className="px-4 py-3 font-medium">Ngày đặt</th>
                <th className="px-4 py-3 font-medium">Tổng tiền</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium text-right">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-500">Chưa có đơn hàng nào phù hợp.</td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-600 font-mono text-xs">
                      {o.id.split('-')[0].toUpperCase()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{o.nguoi_nhan}</p>
                      <p className="text-xs text-slate-500">{o.so_dien_thoai}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">
                      {new Date(o.thoi_gian_tao).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-4 py-3 font-bold text-blue-700">
                      {o.tong_tien.toLocaleString('vi-VN')} ₫
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.trang_thai}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        className={`text-xs font-bold px-2 py-1.5 rounded border focus:outline-none focus:ring-2 focus:ring-slate-400 ${getStatusColor(o.trang_thai)}`}
                      >
                        <option value={1}>1 - Chờ xác nhận</option>
                        <option value={2}>2 - Đang giao hàng</option>
                        <option value={3}>3 - Hoàn tất</option>
                        <option value={4}>4 - Đã hủy</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button 
                        onClick={() => openOrderDetail(o.id)}
                        className="text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded transition"
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Chi tiết đơn hàng */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                Chi tiết Đơn hàng <span className="font-mono text-blue-600">#{selectedOrder.split('-')[0].toUpperCase()}</span>
              </h2>
              <button 
                onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✖
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {loadingDetail ? (
                <div className="text-center text-slate-500 py-8">Đang tải chi tiết...</div>
              ) : orderDetail ? (
                <div className="space-y-6">
                  {/* Info */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-slate-500">Khách hàng</p>
                      <p className="font-medium text-slate-900">{orderDetail.nguoi_nhan}</p>
                      <p className="text-slate-600">{orderDetail.so_dien_thoai}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-slate-500">Trạng thái</p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${getStatusColor(orderDetail.trang_thai)}`}>
                        {getStatusText(orderDetail.trang_thai)}
                      </span>
                    </div>
                    <div className="space-y-1 col-span-2">
                      <p className="text-slate-500">Địa chỉ giao hàng</p>
                      <p className="font-medium text-slate-900">{orderDetail.so_nha_ten_duong}</p>
                      <p className="text-slate-600 text-xs">{[orderDetail.phuong_xa, orderDetail.quan_huyen, orderDetail.tinh_thanh].filter(Boolean).join(', ')}</p>
                    </div>
                  </div>

                  {/* Items */}
                  <div>
                    <h3 className="font-bold text-slate-800 mb-3 border-b pb-2">Sản phẩm đã mua</h3>
                    <div className="space-y-3">
                      {orderDetail.items?.map((item, idx) => (
                        <div key={idx} className="flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                          <img 
                            src={item.hinh_anh_url || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23e2e8f0"/></svg>'} 
                            alt={item.ten}
                            className="w-16 h-16 object-cover rounded bg-white border"
                            onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23e2e8f0"/></svg>'; }}
                          />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900 line-clamp-1">{item.ten}</p>
                            <p className="text-sm text-slate-500">SL: {item.so_luong} x <span className="font-medium text-blue-700">{item.gia_luc_mua.toLocaleString('vi-VN')} ₫</span></p>
                          </div>
                          <div className="font-bold text-slate-900">
                            {(item.so_luong * item.gia_luc_mua).toLocaleString('vi-VN')} ₫
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                    <span className="font-bold text-slate-700">Tổng cộng:</span>
                    <span className="text-xl font-bold text-blue-600">{orderDetail.tong_tien.toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>
              ) : (
                <div className="text-center text-red-500">Lỗi tải dữ liệu.</div>
              )}
            </div>
            
            <div className="p-4 border-t bg-slate-50 flex justify-end">
              <button 
                onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-sm font-medium transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
