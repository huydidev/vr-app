import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatVNTime } from '../../lib/utils';
import WarrantyHistoryModal from '../../components/support/WarrantyHistoryModal';

function WarrantyManage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReq, setSelectedReq] = useState(null);
  const [adminNote, setAdminNote] = useState('');
  const [status, setStatus] = useState(1);
  const [updating, setUpdating] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHistoryWarranty, setSelectedHistoryWarranty] = useState(null);
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/warranties/requests`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setRequests(await res.json());
      }
    } catch (err) {
      console.error('Lỗi tải danh sách YCBH:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdate = async () => {
    if (!selectedReq) return;
    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/warranties/requests/${selectedReq.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ trang_thai: status, ghi_chu_admin: adminNote })
      });
      if (res.ok) {
        alert('Cập nhật thành công');
        setSelectedReq(null);
        fetchRequests();
      } else {
        alert('Cập nhật thất bại');
      }
    } catch (err) {
      console.error(err);
      alert('Lỗi hệ thống');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (stt) => {
    switch (stt) {
      case 1: return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-lg uppercase">Chờ xử lý</span>;
      case 2: return <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-lg uppercase">Đang xử lý</span>;
      case 3: return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg uppercase">Hoàn tất</span>;
      case 4: return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-lg uppercase">Từ chối</span>;
      default: return null;
    }
  };

  const getOrderStatusBadge = (stt) => {
    switch (Number(stt)) {
      case 1: return <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-xs font-semibold">Chờ xác nhận</span>;
      case 2: return <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs font-semibold">Đang giao</span>;
      case 3: return <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-xs font-semibold">Hoàn tất</span>;
      case 4: return <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded text-xs font-semibold">Đã hủy</span>;
      default: return <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs">N/A</span>;
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesStatus = statusFilter === 'all' || req.trang_thai === Number(statusFilter);
    const matchesSearch = searchTerm === '' || 
      req.bao_hanh_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.so_dien_thoai?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.san_pham_ten?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const counts = {
    all: requests.length,
    1: requests.filter(r => r.trang_thai === 1).length,
    2: requests.filter(r => r.trang_thai === 2).length,
    3: requests.filter(r => r.trang_thai === 3).length,
    4: requests.filter(r => r.trang_thai === 4).length
  };

  const tabs = [
    { value: 'all', label: 'Tất cả' },
    { value: '1', label: 'Chờ xử lý' },
    { value: '2', label: 'Đang xử lý' },
    { value: '3', label: 'Hoàn tất' },
    { value: '4', label: 'Từ chối' }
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
            placeholder="Tìm mã BH, tên, SĐT, SP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-170px)]">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-4 text-sm font-semibold text-slate-600">Mã BH</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">Khách hàng</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">Sản phẩm</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">Ngày tạo</th>
                  <th className="p-4 text-sm font-semibold text-slate-600">Trạng thái</th>
                  <th className="p-4 text-sm font-semibold text-slate-600 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      Chưa có yêu cầu bảo hành nào phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredRequests.map(req => (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-sm font-mono font-medium text-slate-700">{req.bao_hanh_id}</td>
                      <td className="p-4 text-sm text-slate-600">
                        <p className="font-bold text-slate-800">{req.ho_ten}</p>
                        <p>{req.so_dien_thoai}</p>
                      </td>
                      <td className="p-4 text-sm font-medium text-slate-700 max-w-[200px] truncate" title={req.san_pham_ten}>
                        {req.san_pham_ten}
                      </td>
                      <td className="p-4 text-sm text-slate-500">
                        {formatVNTime(req.thoi_gian_tao)}
                      </td>
                      <td className="p-4">
                        {getStatusBadge(req.trang_thai)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <button 
                            onClick={() => {
                              setSelectedReq(req);
                              setViewMode(true);
                              setStatus(req.trang_thai);
                              setAdminNote(req.ghi_chu_admin || '');
                            }}
                            className="px-3 py-1.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors text-xs flex items-center gap-1.5 shadow-sm"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            Xem chi tiết
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedReq(req);
                              setViewMode(false);
                              setStatus(req.trang_thai);
                              setAdminNote(req.ghi_chu_admin || '');
                            }}
                            className="px-3 py-1.5 bg-[#1e3a8a] text-white font-medium rounded-lg hover:bg-[#172e6e] transition-colors text-xs shadow-sm flex items-center gap-1.5"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            Xử lý
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedReq && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-xl flex flex-col max-h-[90vh]">
            <div className="p-4 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                {viewMode ? 'Chi tiết thông tin bảo hành' : 'Xử lý yêu cầu bảo hành'}
                <span className="text-xs font-normal text-slate-500">({selectedReq.bao_hanh_id})</span>
              </h3>
              <button onClick={() => setSelectedReq(null)} className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-500">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {/* Thông tin Khách hàng & Sản phẩm */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    Khách hàng yêu cầu
                  </h4>
                  <p className="font-bold text-slate-800 text-base">{selectedReq.ho_ten}</p>
                  <p className="text-sm text-slate-600 mt-1">SĐT: <span className="font-semibold text-slate-700">{selectedReq.so_dien_thoai}</span></p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                    Sản phẩm Bảo hành
                  </h4>
                  <p className="font-bold text-slate-800 text-base line-clamp-1" title={selectedReq.san_pham_ten}>{selectedReq.san_pham_ten}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                    <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">Mã BH: {selectedReq.bao_hanh_id}</span>
                    {selectedReq.phan_loai_bao_hanh && (
                      <span className="bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded">{selectedReq.phan_loai_bao_hanh}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Thông tin Thời hạn Bảo hành & Đơn hàng gốc */}
              <div className="bg-gradient-to-br from-blue-50/70 to-slate-50 p-4 rounded-xl border border-blue-100 mb-6">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 mb-4">
                  <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5 m-0">
                    <span className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                      Hồ sơ bảo hành & Đơn mua
                    </span>
                    {selectedReq.trang_thai_don_hang !== undefined && getOrderStatusBadge(selectedReq.trang_thai_don_hang)}
                  </h4>
                  <button 
                    onClick={() => setSelectedHistoryWarranty(selectedReq)}
                    className="text-xs font-medium bg-white text-blue-700 border border-blue-200 px-3 py-1.5 rounded hover:bg-blue-50 transition-colors flex items-center gap-1 w-fit"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    Xem lịch sử bảo hành
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Mã đơn hàng</span>
                    <span className="font-mono font-bold text-slate-800">
                      {selectedReq.don_hang_id ? `#${selectedReq.don_hang_id.split('-')[0].toUpperCase()}` : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Thời hạn bảo hành</span>
                    <span className="font-semibold text-slate-800">{selectedReq.thoi_han_thang || 0} tháng</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Ngày mua</span>
                    <span className="font-medium text-slate-700">
                      {selectedReq.ngay_mua ? new Date(selectedReq.ngay_mua).toLocaleDateString('vi-VN') : 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Ngày hết hạn</span>
                    <span className="font-medium text-emerald-700">
                      {selectedReq.ngay_kich_hoat ? (() => {
                        const d = new Date(selectedReq.ngay_kich_hoat);
                        d.setMonth(d.getMonth() + (selectedReq.thoi_han_thang || 0));
                        return d.toLocaleDateString('vi-VN');
                      })() : 'Chưa kích hoạt'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Ghi chú của khách hàng */}
              <div className="mb-6">
                <p className="font-bold text-slate-800 mb-2 text-sm">Ghi chú yêu cầu từ khách hàng</p>
                <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-slate-700 min-h-[60px]">
                  {selectedReq.ghi_chu_khach_hang || <span className="italic text-slate-400">Không có ghi chú</span>}
                </div>
              </div>

              {/* Hình ảnh đính kèm */}
              {selectedReq.hinh_anh_url && (
                <div className="mb-6">
                  <p className="font-bold text-slate-800 mb-2 text-sm">Hình ảnh đính kèm</p>
                  <img 
                    src={selectedReq.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${selectedReq.hinh_anh_url}` : selectedReq.hinh_anh_url} 
                    alt="Hình ảnh lỗi" 
                    className="max-h-[300px] object-contain bg-slate-100 rounded-lg border border-slate-200 w-full"
                  />
                </div>
              )}

              {/* Phần Xử Lý (hoặc chỉ xem Phản hồi nếu ở chế độ Xem chi tiết) */}
              {viewMode ? (
                <div className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-700">Trạng thái hiện tại:</span>
                    {getStatusBadge(selectedReq.trang_thai)}
                  </div>
                  {selectedReq.ghi_chu_admin && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Ghi chú xử lý từ Admin:</p>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
                        {selectedReq.ghi_chu_admin}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4 pt-4 bg-slate-50/50 p-4 rounded-xl">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Xử lý yêu cầu bảo hành
                  </h4>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Cập nhật trạng thái</label>
                    <select 
                      value={status}
                      onChange={(e) => setStatus(Number(e.target.value))}
                      className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                    >
                      <option value={1}>Chờ xử lý</option>
                      <option value={2}>Đang xử lý</option>
                      <option value={3}>Hoàn tất</option>
                      <option value={4}>Từ chối</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Ghi chú của Admin (Phản hồi khách)</label>
                    <textarea 
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      rows="3"
                      className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                      placeholder="Nhập phản hồi hoặc ghi chú xử lý..."
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 flex justify-end items-center gap-3">
              <button 
                onClick={() => navigate('/admin/chat', {
                  state: {
                    userId: selectedReq.nguoi_dung_id,
                    user: {
                      nguoi_dung_id: selectedReq.nguoi_dung_id,
                      ho_ten: selectedReq.ho_ten,
                      so_dien_thoai: selectedReq.so_dien_thoai
                    }
                  }
                })} 
                className="px-5 py-2.5 bg-[#1e3a8a] text-white font-medium hover:bg-[#172e6e] rounded-lg transition-colors text-sm shadow-sm flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                Gửi tin nhắn
              </button>
              {viewMode ? (
                <button 
                  onClick={() => setViewMode(false)}
                  className="px-5 py-2.5 bg-[#1e3a8a] text-white font-medium hover:bg-[#172e6e] rounded-lg transition-colors text-sm shadow-sm flex items-center justify-center"
                >
                  Chuyển sang Xử lý
                </button>
              ) : (
                <button 
                  onClick={handleUpdate}
                  disabled={updating}
                  className="px-5 py-2.5 bg-[#1e3a8a] text-white font-medium hover:bg-[#172e6e] rounded-lg transition-colors disabled:opacity-50 text-sm shadow-sm flex items-center justify-center"
                >
                  {updating ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Lịch sử bảo hành */}
      {selectedHistoryWarranty && (
        <WarrantyHistoryModal
          isOpen={!!selectedHistoryWarranty}
          onClose={() => setSelectedHistoryWarranty(null)}
          warranty={selectedHistoryWarranty}
          requests={requests.filter(r => r.bao_hanh_id === selectedHistoryWarranty.bao_hanh_id)}
        />
      )}
    </div>
  );
}

export default WarrantyManage;

