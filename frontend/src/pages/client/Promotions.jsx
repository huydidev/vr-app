import { useState, useEffect } from "react";
import { API_URL } from "../../config";
import { Link } from "react-router-dom";
import 'react-quill/dist/quill.snow.css';

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPromo, setSelectedPromo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resPromo, resProd] = await Promise.all([
          fetch(`${API_URL}/api/promotions/public`),
          fetch(`${API_URL}/api/products`)
        ]);
        if (resPromo.ok) setPromotions(await resPromo.json());
        if (resProd.ok) setProducts(await resProd.json());
      } catch (error) {
        console.error("Lỗi tải khuyến mãi:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium tracking-wide animate-pulse">Đang tải khuyến mãi...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          Chương Trình Khuyến Mãi
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">
          Cập nhật các chương trình giảm giá và ưu đãi mới nhất từ VR-Store. Mua sắm thông minh, tiết kiệm hết mình!
        </p>
      </div>

      {promotions.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
          <p className="text-xl font-bold text-slate-700">Hiện tại chưa có chương trình khuyến mãi nào.</p>
          <p className="text-slate-500 mt-2">Vui lòng quay lại sau nhé!</p>
          <Link to="/" className="inline-block mt-6 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors">
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {promotions.map((p) => {
            const isAuto = !p.ap_dung_cho_danh_muc;
            const expireDate = p.ngay_het_han ? new Date(p.ngay_het_han) : null;
            
            return (
              <div key={p.id} className="bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md transition-all relative overflow-hidden group flex flex-col p-4">
                <div className="absolute top-0 right-0 bg-red-600 text-white px-3 py-1 rounded-bl-xl font-bold text-xs tracking-wider shadow-sm flex flex-col items-end z-10">
                  <span>GIẢM {p.giam_gia}%</span>
                  {p.giam_toi_da > 0 && <span className="text-[9px] font-medium opacity-90">Tối đa {p.giam_toi_da.toLocaleString('vi-VN')}₫</span>}
                </div>
                
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-red-50 text-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                    </svg>
                  </div>
                  <div className="pt-0.5">
                    <h3 className="text-base font-bold text-slate-900 leading-tight">
                      {isAuto ? 'Tự động giảm giá' : `Nhập mã: ${p.ma_code}`}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {p.ap_dung_cho_danh_muc || 'Tất cả sản phẩm'}
                    </p>
                  </div>
                </div>

                <div className="text-slate-600 text-xs mb-3 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 flex-1 flex flex-col justify-between">
                  <div>
                    {(p.dieu_kien_don_hang > 0 || p.dieu_kien_san_pham > 0) ? (
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-700 uppercase tracking-wider mb-0.5">Điều kiện:</p>
                      <ul className="list-disc list-inside text-slate-500">
                        {p.dieu_kien_don_hang > 0 && <li>Tổng đơn từ: <b>{p.dieu_kien_don_hang.toLocaleString('vi-VN')}₫</b></li>}
                        {p.dieu_kien_san_pham > 0 && <li>Giá SP từ: <b>{p.dieu_kien_san_pham.toLocaleString('vi-VN')}₫</b></li>}
                      </ul>
                    </div>
                    ) : (
                      <p className="text-slate-500 italic">Áp dụng ngay không cần điều kiện!</p>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => setSelectedPromo(p)} 
                    className="mt-2 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-lg transition-colors w-max text-[10px] uppercase tracking-wider flex items-center gap-1.5"
                  >
                    Xem chi tiết
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </button>
                </div>

                <div className="flex items-end justify-between mt-auto">
                  <div className="text-xs">
                    {p.so_luong > 0 ? (
                      <span className="text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded">Còn {p.so_luong}</span>
                    ) : (
                      <span className="text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">Không giới hạn</span>
                    )}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 flex flex-col items-end leading-tight">
                    <span>{p.ngay_bat_dau ? `Từ: ${new Date(p.ngay_bat_dau).toLocaleDateString('vi-VN')}` : ''}</span>
                    <span className="text-slate-600">{expireDate ? `Đến: ${expireDate.toLocaleDateString('vi-VN')}` : 'Không thời hạn'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Popup Xem chi tiết */}
      {selectedPromo && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-6xl h-[90vh] flex flex-col relative animate-in fade-in zoom-in duration-200 overflow-hidden">
            
            {/* Header (Sticky / Fixed) */}
            <div className="bg-blue-600 text-white px-5 py-3 md:px-6 md:py-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shrink-0 z-20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 text-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm backdrop-blur-sm">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                </div>
                <div>
                  <h2 className="text-base md:text-lg font-bold mb-0.5 leading-tight">
                    {!selectedPromo.ap_dung_cho_danh_muc ? 'Chương trình Tự động giảm giá' : `Mã Khuyến Mãi: ${selectedPromo.ma_code}`}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2 py-0.5 bg-white text-blue-700 font-bold rounded text-xs shadow-sm">GIẢM {selectedPromo.giam_gia}%</span>
                    {selectedPromo.giam_toi_da > 0 && (
                      <span className="px-2 py-0.5 bg-amber-400 text-amber-900 font-bold rounded text-xs shadow-sm">Tối đa {selectedPromo.giam_toi_da.toLocaleString('vi-VN')}₫</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs font-medium flex flex-col items-start md:items-end bg-blue-700/50 px-3 py-1.5 rounded-lg border border-blue-500/50 min-w-max backdrop-blur-sm">
                  <span className="text-blue-200 mb-0.5 uppercase tracking-wider text-[9px] font-bold">Thời gian áp dụng</span>
                  <span>{selectedPromo.ngay_bat_dau ? `Từ: ${new Date(selectedPromo.ngay_bat_dau).toLocaleDateString('vi-VN')}` : ''}</span>
                  <span className="text-blue-100">{selectedPromo.ngay_het_han ? `Đến: ${new Date(selectedPromo.ngay_het_han).toLocaleDateString('vi-VN')}` : 'Không thời hạn'}</span>
                </div>
                
                <button 
                  onClick={() => setSelectedPromo(null)}
                  className="w-8 h-8 bg-white/20 hover:bg-red-500 text-white rounded-full flex items-center justify-center transition-colors shadow-sm self-start mt-2 md:mt-0"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8">

              <div 
                className="ql-editor !p-0 text-slate-700 leading-loose" 
                dangerouslySetInnerHTML={{ 
                  __html: selectedPromo.noi_dung ? selectedPromo.noi_dung.replace(/src="\/uploads\//g, `src="${API_URL}/uploads/`) : '' 
                }} 
              />

              {/* Product Slider -> Product Grid */}
              <div className="mt-12 pt-8 pb-8 -mx-6 md:-mx-8 px-6 md:px-8 bg-slate-50 border-t border-slate-100">
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  {selectedPromo.ap_dung_cho_danh_muc ? `Sản phẩm thuộc danh mục: ${selectedPromo.ap_dung_cho_danh_muc}` : 'Sản phẩm áp dụng Khuyến mãi'}
                </h3>
                
                <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide">
                  {(selectedPromo.ap_dung_cho_danh_muc ? products.filter(p => p.danh_muc === selectedPromo.ap_dung_cho_danh_muc) : products).map(product => (
                    <Link
                      key={product.id}
                      to={`/san-pham/${product.id}`}
                      className="bg-white rounded border border-gray-200 overflow-hidden group hover:border-blue-500 hover:shadow-md transition-all flex flex-col min-w-[160px] w-[160px] md:min-w-[200px] md:w-[200px] snap-start shrink-0"
                    >
                      <div className="relative w-full aspect-square bg-gray-50 flex items-center justify-center p-4 border-b border-gray-100">
                        {product.hinh_anh_url ? (
                          <img src={product.hinh_anh_url} alt={product.ten} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500" onError={(e) => { e.target.style.display = "none"; }} />
                        ) : (
                          <div className="w-full h-full bg-gray-200 animate-pulse"></div>
                        )}
                        {product.phan_tram_giam_gia && (
                          <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-red-600 text-white text-[10px] font-bold uppercase rounded shadow-sm">
                            SALE {product.phan_tram_giam_gia}%
                          </span>
                        )}
                      </div>
                      <div className="p-3 flex flex-col flex-1 bg-white">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-500 mb-1 line-clamp-1">{product.danh_muc}</p>
                        <h4 className="text-slate-900 font-semibold text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">{product.ten}</h4>
                        <div className="mt-auto pt-2 flex items-center justify-between">
                           <p className="font-bold text-slate-900 text-base">{product.gia ? product.gia.toLocaleString('vi-VN') : 0}₫</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
