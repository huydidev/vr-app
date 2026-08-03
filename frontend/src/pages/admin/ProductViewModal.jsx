import { createPortal } from "react-dom";

export default function ProductViewModal({ isOpen, onClose, product, onEdit }) {
  if (!isOpen || !product) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">Chi tiết Sản phẩm</h2>
            <p className="text-slate-500 text-sm mt-1">Mã SP: <span className="font-mono text-slate-700">{product.id}</span></p>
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
        
        {/* Body */}
        <div className="overflow-y-auto p-6 flex flex-col md:flex-row gap-8 bg-white flex-1">
          {/* Cột trái: Ảnh */}
          <div className="w-full md:w-1/3 flex flex-col gap-4">
            <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
              <img 
                src={product.hinh_anh_url || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'} 
                alt={product.ten}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'; }}
              />
            </div>
          </div>
          
          {/* Cột phải: Thông tin */}
          <div className="w-full md:w-2/3 flex flex-col gap-6">
            <div>
              <h3 className="text-2xl font-black text-[#1e3a8a] mb-3">{product.ten}</h3>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-blue-50 text-[#1e3a8a] rounded-full text-xs font-bold uppercase tracking-wide border border-blue-100">
                  {product.danh_muc}
                </span>
                {product.has_3d === 1 && (
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wide border border-emerald-100">
                    Hỗ trợ 3D/AR
                  </span>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Giá bán cơ bản</p>
                <p className="text-lg font-bold text-red-600">{product.gia ? product.gia.toLocaleString('vi-VN') : '0'} đ</p>
              </div>

              {product.ds_phan_loai && product.ds_phan_loai.length > 0 ? (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 md:col-span-2">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3">Tồn kho theo tùy chọn (Options)</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {product.ds_phan_loai.map((pl, idx) => {
                      const label = [
                        ...(Array.isArray(pl.kich_thuoc) ? pl.kich_thuoc.map(k => k.ten || k) : []),
                        ...(Array.isArray(pl.mau_sac) ? pl.mau_sac.map(m => m.ten || m) : []),
                        ...(Array.isArray(pl.chat_lieu) ? pl.chat_lieu.map(c => c.ten || c) : [])
                      ].join(' - ') || `Cấu hình ${idx + 1}`;
                      
                      return (
                        <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                          <span className="text-sm font-semibold text-[#1e3a8a] break-words">{label}</span>
                          <div className="text-right shrink-0 ml-2">
                             <span className="block text-xs text-red-600 font-bold">{pl.gia ? parseInt(pl.gia, 10).toLocaleString('vi-VN') + ' đ' : ''}</span>
                             <span className="text-sm text-slate-600">Kho: <span className="font-bold text-slate-900">{pl.ton_kho}</span></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Tồn kho hiện tại</p>
                  <p className="text-lg font-bold text-slate-800">{product.ton_kho} <span className="text-sm font-normal text-slate-500">sản phẩm</span></p>
                </div>
              )}
            </div>
            
            <div className="border-t border-slate-100 pt-6 mt-2 flex-1">
              <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase">Mô tả chi tiết</h4>
              {product.mo_ta ? (
                <div 
                  className="prose prose-sm prose-slate max-w-none text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 h-auto max-h-64 overflow-y-auto"
                  dangerouslySetInnerHTML={{ __html: product.mo_ta }}
                />
              ) : (
                <p className="text-slate-400 italic text-sm bg-slate-50 p-4 rounded-xl border border-slate-100">Chưa có mô tả chi tiết.</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end shrink-0 rounded-b-2xl">
          <button 
            onClick={() => onEdit(product.id)}
            className="px-6 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-lg hover:bg-blue-800 transition-colors shadow-sm uppercase tracking-wide text-sm"
          >
            Chỉnh sửa sản phẩm
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
