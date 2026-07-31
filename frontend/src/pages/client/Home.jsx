import { API_URL } from '../../config';
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { btn } from "../../theme";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        if (res.ok) {
          const data = await res.json();
          // Lấy 8 sản phẩm đầu tiên làm nổi bật
          setProducts(data.slice(0, 8));
        }
      } catch (error) {
        console.error("Lỗi khi tải sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_URL}/api/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data.home_slider_data) {
            const parsed = JSON.parse(data.home_slider_data);
            if (parsed && parsed.length > 0) {
              setSlides(parsed);
            }
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải slider:", error);
      }
    };

    fetchProducts();
    fetchSettings();
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner / Slider */}
      {slides.length > 0 ? (
        <div className="relative w-full h-[300px] md:h-[400px] rounded-md overflow-hidden bg-gray-900 group">
          {slides.map((slide, idx) => (
            <div 
              key={idx} 
              className={`absolute inset-0 transition-opacity duration-1000 flex items-center ${idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
            >
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-60" 
                style={{ backgroundImage: `url(${slide.image})` }}
              ></div>
              <div className="absolute inset-0 bg-black/30" />
              
              <div className="relative z-20 px-8 md:px-16 w-full max-w-3xl transform transition-transform duration-700 translate-y-0">
                <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-tight mb-4">
                  {slide.title1} <br/> 
                  <span className="text-blue-400 font-medium">{slide.title2}</span>
                </h1>
                <p className="text-base text-gray-200 mb-8 max-w-xl">
                  {slide.desc}
                </p>
                <Link to={slide.link || "/san-pham"} className="inline-block bg-white text-slate-900 hover:bg-gray-100 font-semibold px-6 py-2.5 rounded transition-colors text-sm uppercase tracking-wide">
                  XEM CHI TIẾT
                </Link>
              </div>
            </div>
          ))}

          {/* Slider Controls */}
          {slides.length > 1 && (
            <>
              <button 
                onClick={() => setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/20 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button 
                onClick={() => setCurrentSlide(prev => (prev + 1) % slides.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 bg-black/20 hover:bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
              
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
                {slides.map((_, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${idx === currentSlide ? 'bg-blue-500 w-6' : 'bg-white/50 hover:bg-white'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="relative w-full h-[300px] md:h-[400px] rounded-md overflow-hidden flex items-center bg-gray-900">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop')] opacity-60 bg-cover bg-center"></div>
          <div className="absolute inset-0 bg-black/30" />
          
          <div className="relative z-10 px-8 md:px-16 w-full max-w-3xl">
            <h1 className="text-3xl md:text-5xl font-bold text-white tracking-tight leading-tight mb-4">
              Nội thất Đương đại <br/> 
              <span className="text-blue-400 font-medium">Phong cách sống tinh tế</span>
            </h1>
            <p className="text-base text-gray-200 mb-8 max-w-xl">
              Khám phá bộ sưu tập sản phẩm nội thất cao cấp với công nghệ AR, giúp bạn dễ dàng chọn lựa không gian sống hoàn hảo.
            </p>
            <Link to="/san-pham" className="inline-block bg-white text-slate-900 hover:bg-gray-100 font-semibold px-6 py-2.5 rounded transition-colors text-sm uppercase tracking-wide">
              XEM SẢN PHẨM
            </Link>
          </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="flex flex-col gap-6">
        <div className="flex items-end justify-between gap-6 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sản phẩm Nổi bật</h2>
            <p className="text-slate-500 mt-1 text-sm">Những thiết kế được yêu thích nhất tại VR-Store</p>
          </div>
          <Link to="/san-pham" className="text-blue-600 hover:text-blue-800 font-semibold text-sm">
            Xem tất cả &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center gap-4">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/san-pham/${product.id}`}
                className="bg-white rounded border border-gray-200 overflow-hidden group hover:border-blue-500 hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative w-full aspect-square bg-gray-50 flex items-center justify-center p-6 border-b border-gray-100">
                  {product.hinh_anh_url ? (
                    <img
                      src={product.hinh_anh_url}
                      alt={product.ten}
                      className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 animate-pulse"></div>
                  )}
                  
                  {product.has_3d === 1 && (
                    <span className="absolute top-3 left-3 px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider rounded border border-blue-200 flex items-center">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-1.5 animate-pulse"></span>
                      AR 3D
                    </span>
                  )}
                  {product.phan_tram_giam_gia && (
                    <span className="absolute top-3 right-3 px-2 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider rounded shadow-sm">
                      SALE {product.phan_tram_giam_gia}%
                    </span>
                  )}
                  
                  <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 bg-white border border-gray-200 text-slate-700 hover:text-blue-600 hover:border-blue-600 rounded flex items-center justify-center shadow-sm transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    </div>
                  </div>
                </div>

                <div className="p-4 flex flex-col flex-1 bg-white">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-gray-500 mb-1">
                    {product.danh_muc}
                  </p>
                  <h3 className="text-slate-900 font-semibold text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                    {product.ten}
                  </h3>
                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <div>
                      {product.gia_khuyen_mai ? (
                        <div className="flex flex-col">
                          <span className="text-[17px] font-bold text-[#d70018]">{product.gia_khuyen_mai.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5 text-sm font-medium">đ</span></span>
                          <span className="text-[13px] text-gray-400 line-through mt-0.5">{product.gia.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5">đ</span></span>
                        </div>
                      ) : (
                        <p className="text-base font-bold text-slate-900">
                          {product.gia.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5 text-sm font-medium">đ</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
