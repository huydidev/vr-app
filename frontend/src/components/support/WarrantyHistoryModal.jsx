import { createPortal } from 'react-dom';

export default function WarrantyHistoryModal({ isOpen, onClose, warranty, requests }) {
  if (!isOpen || !warranty) return null;

  // Sắp xếp requests theo thời gian mới nhất lên đầu
  const sortedRequests = [...requests].sort((a, b) => new Date(b.thoi_gian_tao) - new Date(a.thoi_gian_tao));

  const getStatusBadge = (stt) => {
    switch (stt) {
      case 1: return <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded uppercase">Chờ xử lý</span>;
      case 2: return <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded uppercase">Đang xử lý</span>;
      case 3: return <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded uppercase">Hoàn tất</span>;
      case 4: return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded uppercase">Từ chối</span>;
      default: return <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded uppercase">Không rõ</span>;
    }
  };

  const ngayKichHoat = warranty.ngay_kich_hoat ? new Date(warranty.ngay_kich_hoat) : null;
  const ngayHetHan = ngayKichHoat ? new Date(ngayKichHoat) : null;
  if (ngayHetHan) {
    ngayHetHan.setMonth(ngayHetHan.getMonth() + (warranty.thoi_han_thang || 0));
  }
  const isValid = ngayHetHan && ngayHetHan >= new Date(new Date().setHours(0,0,0,0));

  return createPortal(
    <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#1e3a8a] text-white flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-lg font-bold">Lịch sử Bảo Hành</h3>
            <p className="text-xs text-blue-100 font-mono mt-0.5">Mã: {warranty.ma_bao_hanh || warranty.id || warranty.bao_hanh_id}</p>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#172e6e] hover:bg-[#112250] flex items-center justify-center transition-colors"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50 space-y-6">
          {/* Thông tin Bảo hành */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h4 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              Thông tin sản phẩm
            </h4>
            <p className="font-bold text-lg text-slate-800 line-clamp-2 mb-4">{warranty.san_pham_ten}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="block text-xs text-slate-500 mb-1">Mã đơn hàng</span>
                <span className="font-mono font-semibold text-slate-700">#{warranty.don_hang_id ? warranty.don_hang_id.split('-')[0].toUpperCase() : 'N/A'}</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 mb-1">Thời hạn</span>
                <span className="font-semibold text-slate-700">{warranty.thoi_han_thang} tháng</span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 mb-1">Kích hoạt</span>
                <span className="font-medium text-slate-700">
                  {ngayKichHoat ? ngayKichHoat.toLocaleDateString('vi-VN') : 'Chưa kích hoạt'}
                </span>
              </div>
              <div>
                <span className="block text-xs text-slate-500 mb-1">Trạng thái</span>
                <span className={`font-bold ${isValid ? 'text-emerald-600' : 'text-red-500'}`}>
                  {ngayHetHan ? (isValid ? 'Còn hiệu lực' : 'Đã hết hạn') : 'Chờ kích hoạt'}
                </span>
              </div>
            </div>
          </div>

          {/* Dòng thời gian yêu cầu bảo hành */}
          <div>
            <h4 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Tiến trình bảo hành ({sortedRequests.length})
            </h4>
            
            {sortedRequests.length === 0 ? (
              <div className="bg-white border border-slate-200 border-dashed rounded-xl p-8 text-center text-slate-500">
                Chưa có yêu cầu bảo hành nào cho sản phẩm này.
              </div>
            ) : (
              <div className="relative border-l-2 border-blue-100 ml-3 space-y-6 pb-4">
                {sortedRequests.map((req, idx) => (
                  <div key={req.id || idx} className="relative pl-6">
                    {/* Chấm tròn timeline */}
                    <div className="absolute w-4 h-4 bg-blue-500 rounded-full border-4 border-slate-50 -left-[9px] top-1"></div>
                    
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-blue-300 transition-colors">
                      <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                        <div>
                          <span className="text-xs font-bold text-slate-400 block mb-1">
                            {new Date(req.thoi_gian_tao).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </span>
                          {getStatusBadge(req.trang_thai)}
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-slate-400">YCBH #{req.id}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="font-semibold text-slate-700 block mb-1">Khách hàng yêu cầu:</span>
                          <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 whitespace-pre-line">
                            {req.ghi_chu_khach_hang || 'Không có nội dung'}
                          </p>
                        </div>
                        
                        {req.hinh_anh_url && (
                          <div>
                            <span className="font-semibold text-slate-700 block mb-1">Hình ảnh đính kèm:</span>
                            <a href={req.hinh_anh_url} target="_blank" rel="noreferrer" className="inline-block">
                              <img src={req.hinh_anh_url} alt="Lỗi" className="h-20 w-auto rounded border border-slate-200 object-cover hover:opacity-80 transition-opacity" />
                            </a>
                          </div>
                        )}

                        {req.ghi_chu_admin && (
                          <div className="bg-blue-50/50 p-3 rounded border border-blue-100">
                            <span className="font-semibold text-blue-800 block mb-1 flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              Phản hồi từ Admin:
                            </span>
                            <p className="text-blue-900 whitespace-pre-line">{req.ghi_chu_admin}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
