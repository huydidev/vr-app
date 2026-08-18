import { API_URL } from '../../config';
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function CustomerManage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // State cho Modal chi tiết khách hàng
  const [selectedUser, setSelectedUser] = useState(null);
  const [editForm, setEditForm] = useState({ ho_ten: '', so_dien_thoai: '', mat_khau: '' });
  
  const [userOrdersList, setUserOrdersList] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const token = localStorage.getItem("token");

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/customers`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải khách hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleOpenDetail = async (c) => {
    setSelectedUser(c);
    setEditForm({ ho_ten: c.ho_ten, so_dien_thoai: c.so_dien_thoai, mat_khau: '' });
    
    // Fetch orders
    setLoadingOrders(true);
    try {
      const res = await fetch(`${API_URL}/api/orders/user/${c.id}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUserOrdersList(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleViewOrderDetail = async (orderId) => {
    setLoadingDetail(true);
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedOrderDetail(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/customers/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      if (res.ok) {
        alert('Cập nhật thành công');
        fetchCustomers();
        // Update local state so UI updates
        setSelectedUser({...selectedUser, ho_ten: editForm.ho_ten, so_dien_thoai: editForm.so_dien_thoai});
        setEditForm({...editForm, mat_khau: ''});
      } else {
        alert('Lỗi cập nhật khách hàng');
      }
    } catch (error) {
      console.error(error);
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

  if (loading) return <div className="p-8 text-slate-500">Đang tải dữ liệu...</div>;

  const filteredCustomers = customers.filter(c => 
    c.ho_ten.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.so_dien_thoai.includes(searchQuery)
  );

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">
      {/* Thanh tìm kiếm */}
      <div className="mb-4 flex gap-4">
        <div className="relative flex-1 max-w-md">
          <input 
            type="text"
            placeholder="Tìm kiếm theo tên hoặc SĐT..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-sm"
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-170px)]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4 font-semibold">ID</th>
                <th className="px-6 py-4 font-semibold">Họ tên</th>
                <th className="px-6 py-4 font-semibold">Số điện thoại</th>
                <th className="px-6 py-4 font-semibold">Tổng chi tiêu</th>
                <th className="px-6 py-4 font-semibold text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Không tìm thấy khách hàng
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer group" onClick={() => handleOpenDetail(c)}>
                    <td className="px-6 py-4 font-mono text-slate-500">{c.id}</td>
                    <td className="px-6 py-4 font-medium text-slate-900 group-hover:text-[#1e3a8a] transition-colors">{c.ho_ten}</td>
                    <td className="px-6 py-4 text-slate-600">{c.so_dien_thoai}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">
                      {c.tong_chi_tieu ? c.tong_chi_tieu.toLocaleString('vi-VN') + ' ₫' : '0 ₫'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleOpenDetail(c); }}
                        className="px-4 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Xem chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Hợp nhất Chi tiết khách hàng */}
      {selectedUser && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <h3 className="font-bold text-slate-800 text-lg">
                Hồ sơ Khách hàng
              </h3>
              <button onClick={() => { setSelectedUser(null); setSelectedOrderDetail(null); }} className="text-slate-400 hover:text-slate-600 bg-white p-1 rounded-full shadow-sm">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 flex flex-col md:flex-row p-6 gap-6">
              {/* Cột 1: Form sửa thông tin */}
              <div className="w-full md:w-[30%] flex flex-col justify-between">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 shadow-sm">
                  <h4 className="font-bold text-slate-800 mb-3 border-b pb-1.5 text-sm">Thông tin cá nhân</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Họ tên</label>
                      <input 
                        type="text" 
                        value={editForm.ho_ten}
                        onChange={e => setEditForm({...editForm, ho_ten: e.target.value})}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Số điện thoại</label>
                      <input 
                        type="text" 
                        value={editForm.so_dien_thoai}
                        onChange={e => setEditForm({...editForm, so_dien_thoai: e.target.value})}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Mật khẩu mới</label>
                      <input 
                        type="password" 
                        placeholder="Bỏ trống nếu giữ nguyên"
                        value={editForm.mat_khau}
                        onChange={e => setEditForm({...editForm, mat_khau: e.target.value})}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      />
                    </div>
                    <button onClick={handleSaveEdit} className="w-full mt-2 px-4 py-2 text-sm font-bold text-white bg-[#1e3a8a] hover:bg-blue-800 rounded-lg shadow-sm transition-colors">
                      Lưu thay đổi
                    </button>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 shadow-sm">
                  <h4 className="font-bold text-blue-900 mb-3 border-b border-blue-200 pb-2 text-sm">Thống kê giao dịch</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-700 font-medium">Tổng số đơn hàng:</span>
                      <span className="font-bold text-blue-900 text-base">{userOrdersList.filter(o => Number(o.trang_thai) !== 4).length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-blue-700 font-medium">Tổng chi tiêu:</span>
                      <span className="font-bold text-blue-900 text-base">
                        {selectedUser.tong_chi_tieu ? selectedUser.tong_chi_tieu.toLocaleString('vi-VN') + ' ₫' : '0 ₫'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cột 2: Bảng lịch sử đơn hàng */}
              <div className="w-full md:w-[70%] flex flex-col">
                {selectedOrderDetail ? (
                  <div className="flex flex-col h-full">
                    <div className="flex items-center gap-3 mb-4 shrink-0">
                      <button onClick={() => setSelectedOrderDetail(null)} className="p-1 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                      </button>
                      <h4 className="font-bold text-slate-800">
                        Chi tiết Đơn hàng <span className="text-[#1e3a8a] font-mono">#{selectedOrderDetail.id.split('-')[0].toUpperCase()}</span>
                      </h4>
                    </div>
                    <div className="border border-slate-200 rounded-xl overflow-hidden flex-1 flex flex-col">
                      {loadingDetail ? (
                        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">Đang tải chi tiết...</div>
                      ) : (
                        <div className="flex flex-col h-full bg-slate-50/50">
                          {/* Phần thông tin cố định ở trên */}
                          <div className="p-4 bg-white border-b border-slate-100 shrink-0">
                            <div className="flex flex-wrap gap-4 text-xs justify-between">
                              <div className="flex-1 min-w-[120px]">
                                <p className="text-slate-500 mb-1">Người nhận</p>
                                <p className="font-semibold text-slate-800">{selectedOrderDetail.nguoi_nhan}</p>
                                <p className="text-slate-600">{selectedOrderDetail.so_dien_thoai}</p>
                              </div>
                              <div className="flex-1 min-w-[120px]">
                                <p className="text-slate-500 mb-1">Trạng thái</p>
                                <span className={`inline-block px-2 py-1 rounded font-bold ${
                                  selectedOrderDetail.trang_thai === 3 ? 'bg-emerald-100 text-emerald-700' :
                                  selectedOrderDetail.trang_thai === 4 ? 'bg-red-100 text-red-700' :
                                  selectedOrderDetail.trang_thai === 2 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {getStatusText(selectedOrderDetail.trang_thai)}
                                </span>
                              </div>
                              <div className="flex-1 min-w-[120px]">
                                <p className="text-slate-500 mb-1">Địa chỉ</p>
                                <p className="font-medium text-slate-800">{selectedOrderDetail.so_nha_ten_duong}</p>
                                <p className="text-slate-500">{[selectedOrderDetail.phuong_xa, selectedOrderDetail.quan_huyen, selectedOrderDetail.tinh_thanh].filter(Boolean).join(', ')}</p>
                              </div>
                            </div>
                          </div>

                          {/* Phần danh sách sản phẩm cuộn được */}
                          <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-slate-50/30">
                            <h5 className="font-bold text-slate-700 mb-2 sticky top-0 bg-slate-50/90 backdrop-blur pb-1 z-10 text-sm">Sản phẩm</h5>
                            {selectedOrderDetail.items?.map((item, idx) => (
                              <div key={idx} className="flex gap-3 items-center bg-white p-2 rounded-lg border border-slate-100 shadow-sm">
                                <img 
                                  src={item.hinh_anh_url || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="%23e2e8f0"/></svg>'} 
                                  alt={item.ten}
                                  className="w-10 h-10 object-cover rounded bg-slate-50 border"
                                  onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="%23e2e8f0"/></svg>'; }}
                                />
                                <div className="flex-1">
                                  <p className="font-medium text-slate-800 text-xs line-clamp-1">{item.ten}</p>
                                  {item.phan_loai && (
                                    <p className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded inline-block w-fit mt-0.5 mb-1">{item.phan_loai}</p>
                                  )}
                                  <p className="text-[11px] text-slate-500">SL: {item.so_luong} x <span className="font-medium text-[#1e3a8a]">{item.gia_luc_mua.toLocaleString('vi-VN')} ₫</span></p>
                                </div>
                                <div className="font-bold text-slate-800 text-xs">
                                  {(item.so_luong * item.gia_luc_mua).toLocaleString('vi-VN')} ₫
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Phần tổng kết cố định ở dưới */}
                          <div className="p-4 bg-white border-t border-slate-100 shrink-0">
                            <div className="space-y-1 mb-3 text-xs">
                              <div className="flex justify-between text-slate-600">
                                <span>Tiền ship:</span>
                                <span>{selectedOrderDetail.phi_van_chuyen ? selectedOrderDetail.phi_van_chuyen.toLocaleString('vi-VN') + ' ₫' : 'Miễn phí'}</span>
                              </div>
                              <div className="flex justify-between text-slate-600">
                                <span>Giảm giá:</span>
                                <span className="text-red-500">-{selectedOrderDetail.giam_gia ? selectedOrderDetail.giam_gia.toLocaleString('vi-VN') : '0'} ₫</span>
                              </div>
                              <div className="flex justify-between text-slate-600">
                                <span>Thanh toán:</span>
                                <span className={selectedOrderDetail.trang_thai_thanh_toan === 1 ? 'font-bold text-emerald-600' : 'font-bold text-amber-600'}>
                                  {selectedOrderDetail.trang_thai_thanh_toan === 1 ? 'Đã thanh toán' : 'Chưa thanh toán'}
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t border-slate-200">
                              <span className="font-bold text-slate-700 text-sm">Tổng cộng:</span>
                              <span className="text-base font-bold text-[#1e3a8a]">{selectedOrderDetail.tong_tien.toLocaleString('vi-VN')} ₫</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    <h4 className="font-bold text-slate-800 mb-4 shrink-0">Lịch sử giao dịch</h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden flex-1 flex flex-col">
                      <div className="overflow-auto flex-1">
                        {loadingOrders ? (
                          <div className="p-8 text-center text-slate-500 text-sm">Đang tải đơn hàng...</div>
                        ) : userOrdersList.length === 0 ? (
                          <div className="p-8 text-center text-slate-500 text-sm">Khách hàng này chưa phát sinh giao dịch nào.</div>
                        ) : (
                          <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-slate-100 text-slate-600 sticky top-0 shadow-sm z-10">
                              <tr>
                                <th className="px-4 py-3 font-medium">Mã đơn</th>
                                <th className="px-4 py-3 font-medium">Ngày đặt</th>
                                <th className="px-4 py-3 font-medium">Trạng thái</th>
                                <th className="px-4 py-3 font-medium text-right">Tổng tiền</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                              {userOrdersList.map(o => (
                                <tr key={o.id} onClick={() => handleViewOrderDetail(o.id)} className="hover:bg-blue-50 cursor-pointer transition-colors">
                                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{o.id.split('-')[0].toUpperCase()}</td>
                                  <td className="px-4 py-3 text-slate-600 text-xs">{new Date(o.thoi_gian_tao).toLocaleString('vi-VN')}</td>
                                  <td className="px-4 py-3 font-semibold text-slate-700 text-xs">{getStatusText(o.trang_thai)}</td>
                                  <td className="px-4 py-3 text-right font-bold text-[#1e3a8a] text-xs">{o.tong_tien.toLocaleString('vi-VN')} ₫</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
