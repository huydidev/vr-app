import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";

export default function PromotionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [promo, setPromo] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promoRes, prodRes] = await Promise.all([
          fetch(`${API_URL}/api/promotions/public/${id}`),
          fetch(`${API_URL}/api/products`)
        ]);

        if (!promoRes.ok) {
          navigate('/khuyen-mai');
          return;
        }

        const promoData = await promoRes.json();
        const prodData = await prodRes.json();
        
        setPromo(promoData);
        setProducts(prodData);
      } catch (error) {
        console.error("Lỗi khi tải chi tiết khuyến mãi:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  if (loading) return <div className="p-12 text-center text-slate-700">Đang tải chi tiết...</div>;
  if (!promo) return <div className="p-12 text-center text-slate-700">Không tìm thấy khuyến mãi</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 pt-0 pb-8">
      <Link to="/khuyen-mai" className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700 mb-4 transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Trở về Khuyến mãi
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
            Giảm {promo.giam_gia}%
          </span>
          <span className="text-slate-700 text-sm font-medium">
            {promo.ngay_bat_dau ? `Từ: ${new Date(promo.ngay_bat_dau).toLocaleDateString('vi-VN')}` : 'Từ: Hôm nay'} - {promo.ngay_het_han ? `Đến: ${new Date(promo.ngay_het_han).toLocaleDateString('vi-VN')}` : 'Không thời hạn'}
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight">
          {!promo.ap_dung_cho_danh_muc ? 'Chương trình Tự động giảm giá' : `Mã Khuyến Mãi: ${promo.ma_code}`}
        </h1>

        <div className="prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-a:text-blue-600 hover:prose-a:text-blue-700 mt-6 mb-8">
          {promo.noi_dung ? (
            <div dangerouslySetInnerHTML={{ __html: promo.noi_dung.replace(/src="([^"]*?)\/uploads\//g, `src="${API_URL}/uploads/`) }}></div>
          ) : (
            <p className="text-slate-700 italic">Đang cập nhật nội dung chi tiết...</p>
          )}
        </div>

        {/* Product Slider -> Product Grid */}
        <div className="mt-12 pt-8 border-t border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            Sản phẩm áp dụng Khuyến mãi
          </h3>
          
          <div className="flex overflow-x-auto gap-4 pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {(promo.ap_dung_cho_danh_muc ? products.filter(p => p.danh_muc === promo.ap_dung_cho_danh_muc) : products).map(product => (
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
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 bg-blue-600 text-white text-[10px] font-bold uppercase rounded shadow-sm">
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
  );
}
