import { useState, useEffect } from "react";
import { API_URL } from "../../config";
import { Link, useNavigate } from "react-router-dom";
import 'react-quill/dist/quill.snow.css';

export default function Promotions() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/promotions/public`);
        if (res.ok) {
          const data = await res.json();
          setPromotions(data);
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu:", error);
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
                    onClick={() => navigate(`/khuyen-mai/${p.id}`)}
                    className="mt-6 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors text-sm"
                  >
                    Xem chi tiết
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
    </div>
  );
}
