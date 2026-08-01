import { API_URL } from '../../config';
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { btn } from "../../theme";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        if (res.ok) {
          const data = await res.json();
          // Lấy 8 sản phẩm để chia thành 2 hàng 4 cột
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

    const fetchPromotions = async () => {
      try {
        const res = await fetch(`${API_URL}/api/promotions/public`);
        if (res.ok) {
          const data = await res.json();
          setPromotions(data.slice(0, 3));
        }
      } catch (error) {
        console.error("Lỗi khi tải khuyến mãi:", error);
      }
    };

    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/posts`);
        if (res.ok) {
          const data = await res.json();
          setPosts(data.slice(0, 6));
        }
      } catch (error) {
        console.error("Lỗi khi tải tin tức:", error);
      }
    };

    fetchProducts();
    fetchSettings();
    fetchPromotions();
    fetchPosts();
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
        <div className="relative border-b border-gray-200 pb-4 text-center">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">Sản phẩm Nổi bật</h2>
          <p className="text-slate-500 mt-1 text-sm">Những thiết kế được yêu thích nhất tại VR-Store</p>
          <Link to="/san-pham" className="absolute right-0 bottom-4 text-blue-600 hover:text-blue-800 font-semibold text-sm hidden sm:block">
            Xem tất cả &rarr;
          </Link>
        </div>

        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center gap-4">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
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

      {/* Promotions Section */}
      {promotions.length > 0 && (
        <div className="flex flex-col gap-6 pt-10 border-t border-gray-100">
          <div className="relative border-b border-gray-200 pb-4 text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">Khuyến Mãi Đặc Biệt</h2>
            <p className="text-slate-500 mt-1 text-sm">Cơ hội mua sắm với mức giá siêu ưu đãi</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {promotions.map(promo => (
              <div key={promo.id} className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-6 border border-red-100 flex flex-col items-start gap-4 hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-16 h-16 text-red-600 transform rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
                </div>
                <span className="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold tracking-wider relative z-10 shadow-sm">{promo.ma_code}</span>
                <div className="relative z-10">
                  <h3 className="font-bold text-lg text-slate-900 leading-tight mb-2">{promo.ten_chuong_trinh}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{promo.mo_ta}</p>
                </div>
                {promo.phan_tram_giam && (
                  <div className="mt-auto relative z-10 bg-white/60 px-3 py-1.5 rounded-lg border border-red-100/50">
                    <span className="text-sm font-semibold text-red-600">Giảm thêm {promo.phan_tram_giam}%</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* News/Articles Slider Section */}
      {posts.length > 0 && (
        <div className="flex flex-col gap-6 pt-10 border-t border-gray-100">
          <div className="relative border-b border-gray-200 pb-4 text-center">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight uppercase">Cẩm Nang Nội Thất</h2>
            <p className="text-slate-500 mt-1 text-sm">Xu hướng, mẹo vặt và kiến thức không gian sống</p>
            <Link to="/tin-tuc" className="absolute right-0 bottom-4 text-blue-600 hover:text-blue-800 font-semibold text-sm hidden sm:block">
              Xem tất cả &rarr;
            </Link>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-6 snap-x pt-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {posts.map(post => (
              <Link key={post.id} to={`/tin-tuc/${post.id}`} className="min-w-[280px] md:min-w-[350px] bg-white rounded-xl border border-gray-200 overflow-hidden group snap-start hover:shadow-lg transition-all flex flex-col">
                <div className="h-48 bg-gray-100 overflow-hidden relative">
                   {post.hinh_anh_url ? (
                     <img src={post.hinh_anh_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-gray-400 bg-slate-100">
                       <svg className="w-12 h-12 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     </div>
                   )}
                   <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors"></div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                   <h3 className="font-bold text-lg text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">{post.tieu_de}</h3>
                   <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">{post.tom_tat}</p>
                   <div className="mt-auto pt-4 text-xs font-semibold text-blue-600 uppercase tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
                     Đọc tiếp
                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                   </div>
                </div>
              </Link>
            ))}
          </div>
          <style>{`
            /* Hide scrollbar for Chrome, Safari and Opera */
            .overflow-x-auto::-webkit-scrollbar {
              display: none;
            }
          `}</style>
        </div>
      )}
    </div>
  );
}
