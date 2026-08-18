import { API_URL } from '../../config';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/hooks/useAuth';
import InvoiceModal from '../../components/support/InvoiceModal';

export default function OrderManage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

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

  const filteredByStatus = statusFilter === 'all' ? orders : orders.filter(o => o.trang_thai === parseInt(statusFilter, 10));
  
  const filteredOrders = filteredByStatus.filter(o => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const shortId = o.id.split('-')[0].toLowerCase();
    return shortId.includes(term) ||
           (o.nguoi_nhan && o.nguoi_nhan.toLowerCase().includes(term)) ||
           (o.so_dien_thoai && o.so_dien_thoai.includes(term));
  });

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

      <div className="flex flex-col md:flex-row gap-4 mb-4 md:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
          {tabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${
                statusFilter === tab.value 
                  ? 'bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm' 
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
        
        <div className="relative w-full md:w-72 shrink-0">
          <input 
            type="text" 
            placeholder="Tìm mã đơn, tên, SĐT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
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
                        className="text-xs font-medium text-[#1e3a8a] hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded transition"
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
      {selectedOrder && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <h2 className="text-lg font-bold text-slate-800">
                Chi tiết Đơn hàng <span className="font-mono text-[#1e3a8a]">#{selectedOrder.split('-')[0].toUpperCase()}</span>
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => setIsInvoiceOpen(true)}
                  className="px-4 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold rounded-lg transition-colors border border-rose-200 text-sm flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  Xem Hóa Đơn
                </button>
                <button 
                  onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}
                  className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col md:flex-row p-6 gap-6 overflow-hidden">
              {loadingDetail ? (
                <div className="w-full flex items-center justify-center text-slate-500 py-8">Đang tải chi tiết...</div>
              ) : orderDetail ? (
                <>
                  {/* Left Column: Products (70%) */}
                  <div className="w-full md:w-[70%] flex flex-col">
                    <h3 className="font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2 shrink-0">Sản phẩm đã mua</h3>
                    <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                      {orderDetail.items?.map((item, idx) => (
                        <div key={idx} className="flex gap-4 items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                          <img 
                            src={item.hinh_anh_url ? (item.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${item.hinh_anh_url}` : item.hinh_anh_url) : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23e2e8f0"/></svg>'} 
                            alt={item.ten}
                            className="w-16 h-16 object-cover rounded bg-white border border-slate-100"
                            onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="%23e2e8f0"/></svg>'; e.target.onerror = null; }}
                          />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900 line-clamp-1">{item.ten}</p>
                            {item.phan_loai && (
                              <p className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block w-fit mb-1">{item.phan_loai}</p>
                            )}
                            <p className="text-sm text-slate-500">SL: {item.so_luong} x <span className="font-medium text-blue-700">{item.gia_luc_mua.toLocaleString('vi-VN')} ₫</span></p>
                            {item.ma_bao_hanh_list && item.ma_bao_hanh_list.length > 0 && (
                              <div className="mt-2 text-xs">
                                <p className="text-slate-500 mb-1">Mã sản phẩm giao (Mã bảo hành):</p>
                                <div className="flex flex-wrap gap-1.5">
                                  {item.ma_bao_hanh_list.map((ma, i) => (
                                    <span key={i} className="font-mono bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                      {ma}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="font-bold text-slate-900">
                            {(item.so_luong * item.gia_luc_mua).toLocaleString('vi-VN')} ₫
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Info & Totals (30%) */}
                  <div className="w-full md:w-[30%] flex flex-col">
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 shadow-sm flex-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        <h4 className="font-bold text-slate-800 mb-2 border-b border-slate-100 pb-1.5 text-sm">Thông tin đơn hàng</h4>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-slate-500">Khách hàng</p>
                          <p className="font-semibold text-slate-900 text-sm">{orderDetail.nguoi_nhan}</p>
                          <p className="text-slate-600 text-xs">{orderDetail.so_dien_thoai}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-slate-500">Ngày đặt hàng</p>
                          <p className="font-semibold text-slate-900 text-sm">{new Date(orderDetail.thoi_gian_tao || orderDetail.ngay_dat).toLocaleString('vi-VN')}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-slate-500">Trạng thái</p>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${getStatusColor(orderDetail.trang_thai)}`}>
                            {getStatusText(orderDetail.trang_thai)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-slate-500">Địa chỉ giao hàng</p>
                          <p className="font-medium text-slate-900 text-sm">{orderDetail.so_nha_ten_duong}</p>
                          <p className="text-slate-600 text-xs">{[orderDetail.phuong_xa, orderDetail.quan_huyen, orderDetail.tinh_thanh].filter(Boolean).join(', ')}</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
                        <div className="flex justify-between text-slate-600">
                          <span>Phí ship:</span>
                          <span>{orderDetail.phi_van_chuyen ? orderDetail.phi_van_chuyen.toLocaleString('vi-VN') + ' ₫' : 'Miễn phí'}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Giảm giá:</span>
                          <span className="text-red-500">-{orderDetail.giam_gia ? orderDetail.giam_gia.toLocaleString('vi-VN') : '0'} ₫</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>Thanh toán:</span>
                          <span className={orderDetail.trang_thai_thanh_toan === 1 ? 'font-bold text-emerald-600' : 'font-bold text-amber-600'}>
                            {orderDetail.trang_thai_thanh_toan === 1 ? 'Đã thanh toán' : 'Chưa thanh toán'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-slate-200 mt-2">
                          <span className="font-bold text-slate-700">Tổng cộng:</span>
                          <span className="text-lg font-bold text-[#1e3a8a]">{orderDetail.tong_tien.toLocaleString('vi-VN')} ₫</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="w-full text-center text-red-500">Lỗi tải dữ liệu.</div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {orderDetail && (
        <InvoiceModal 
          isOpen={isInvoiceOpen} 
          onClose={() => setIsInvoiceOpen(false)} 
          order={orderDetail} 
        />
      )}
    </div>
  );
}
