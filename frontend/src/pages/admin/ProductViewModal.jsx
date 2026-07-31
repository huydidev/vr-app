import { createPortal } from "react-dom";

export default function ProductViewModal({ isOpen, onClose, product, onEdit }) {
  if (!isOpen || !product) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Chi tiết Sản phẩm</h2>
            <p className="text-slate-500 text-sm mt-1">Mã SP: <span className="font-mono text-slate-700">{product.id}</span></p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors bg-white shadow-sm border border-slate-200">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        {/* Body */}
        <div className="overflow-y-auto p-6 flex flex-col md:flex-row gap-8 bg-white">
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
            {product.has_3d === 1 && (
              <div className="bg-[#1e3a8a]/10 text-[#1e3a8a] text-sm font-bold p-3 rounded-lg flex items-center justify-center gap-2 border border-[#1e3a8a]/20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                Hỗ trợ công nghệ 3D/AR
              </div>
            )}
          </div>
          
          {/* Cột phải: Thông tin */}
          <div className="w-full md:w-2/3 flex flex-col gap-6">
            <div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">{product.ten}</h3>
              <span className="px-3 py-1 bg-blue-50 text-[#1e3a8a] rounded-full text-xs font-bold uppercase tracking-wide border border-blue-100">
                {product.danh_muc}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Giá bán</p>
                <p className="text-lg font-bold text-red-600">{product.gia ? product.gia.toLocaleString('vi-VN') : '0'} đ</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Tồn kho</p>
                <p className="text-lg font-bold text-slate-800">{product.ton_kho} <span className="text-sm font-normal text-slate-500">sản phẩm</span></p>
              </div>
            </div>
            
            <div className="border-t border-slate-100 pt-6 mt-2">
              <h4 className="text-sm font-bold text-slate-900 mb-3">Mô tả sản phẩm</h4>
              {product.mo_ta ? (
                <div 
                  className="prose prose-sm prose-slate max-w-none text-slate-600"
                  dangerouslySetInnerHTML={{ __html: product.mo_ta }}
                />
              ) : (
                <p className="text-slate-400 italic text-sm">Chưa có mô tả chi tiết.</p>
              )}
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
          <button onClick={onClose} className="px-6 py-2.5 bg-white border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
            Đóng
          </button>
          <button 
            onClick={() => onEdit(product.id)}
            className="px-6 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-lg hover:bg-blue-800 transition-colors shadow-sm flex items-center gap-2"
          >
            ✏️ Sửa sản phẩm
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
