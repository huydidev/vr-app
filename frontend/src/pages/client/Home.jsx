import { API_URL } from '../../config';
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { btn } from "../../theme";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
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

    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/categories`);
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (error) {
        console.error("Lỗi khi tải danh mục:", error);
      }
    };

    fetchProducts();
    fetchSettings();
    fetchPromotions();
    fetchPosts();
    fetchCategories();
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
                style={{ backgroundImage: `url(${slide.image?.startsWith('/uploads') ? `${API_URL}${slide.image}` : slide.image})` }}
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

      {/* Categories (Danh mục sản phẩm) */}
      {categories.length > 0 && (
        <div className="mt-8 mb-4">
          <div className="flex items-center justify-center mb-8">
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
            <h2 className="px-6 text-xl md:text-2xl font-extrabold text-blue-950 uppercase tracking-widest text-center whitespace-nowrap">
              KHÔNG GIAN
            </h2>
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 px-0 md:px-4">
          {categories.map((cat) => (
            <Link 
              key={cat.id} 
              to={`/san-pham?category=${encodeURIComponent(cat.ten)}`}
              className="group relative flex flex-col bg-gradient-to-b from-blue-50/50 to-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md hover:border-[#1e3a8a] transition-all hover:-translate-y-1"
            >
              <div className="p-6 flex-1 flex items-center justify-center">
                <img 
                  src={cat.hinh_anh_url ? (cat.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${cat.hinh_anh_url}` : cat.hinh_anh_url) : '/placeholder.png'} 
                  alt={cat.ten} 
                  className="w-full h-auto object-contain transform transition-transform duration-500 group-hover:scale-110 drop-shadow-lg"
                  style={{ maxHeight: '120px' }}
                />
              </div>
              <div className="bg-[#1e3a8a] text-white text-center py-3 font-bold uppercase tracking-wide text-sm">
                {cat.ten}
              </div>
            </Link>
          ))}
        </div>
        </div>
      )}

      {/* Featured Products */}
      <div className="flex flex-col gap-6 mt-12 px-2 md:px-4">
        <div className="flex items-center justify-center">
          <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
          <div className="px-4 flex flex-col items-center">
            <h2 className="text-xl md:text-2xl font-extrabold text-blue-950 uppercase tracking-widest text-center whitespace-nowrap">
              Sản phẩm Nổi bật
            </h2>
            <p className="text-slate-500 mt-1 text-xs md:text-sm text-center">Những thiết kế được yêu thích nhất</p>
          </div>
          <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
        </div>


        {loading ? (
          <div className="min-h-[30vh] flex flex-col items-center justify-center gap-4">
            <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded border border-gray-200 overflow-hidden group hover:border-[#1e3a8a] hover:shadow-lg transition-all flex flex-col"
              >
                <Link to={`/san-pham/${product.id}`} className="relative w-full aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                  {product.phan_tram_giam_gia && (
                    <span className="absolute top-0 left-0 px-3 py-1.5 bg-[#1e3a8a] text-white text-[11px] font-bold uppercase tracking-wider rounded-br-lg shadow-sm z-10">
                      GIẢM {product.phan_tram_giam_gia}%
                    </span>
                  )}
                  
                  {product.hinh_anh_url ? (
                    <img
                      src={product.hinh_anh_url}
                      alt={product.ten}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 animate-pulse"></div>
                  )}
                  
                  {product.has_3d === 1 && (
                    <span className="absolute top-2 right-2 px-2 py-1 bg-white/90 text-[#1e3a8a] text-[10px] font-bold uppercase tracking-wider rounded shadow flex items-center z-10">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-1.5 animate-pulse"></span>
                      AR 3D
                    </span>
                  )}
                </Link>

                <div className="p-4 flex flex-col flex-1 bg-white">
                  <Link to={`/san-pham/${product.id}`}>
                    <h3 className="text-[#1e3a8a] font-extrabold text-lg leading-snug group-hover:text-blue-800 transition-colors line-clamp-2 mb-2 mt-1">
                      {product.ten}
                    </h3>
                  </Link>

                  <div className="mt-auto flex flex-col gap-1 mb-4">
                    {product.gia_khuyen_mai ? (
                      <>
                        <span className="text-xl font-black text-[#d70018] leading-none">{product.gia_khuyen_mai.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5 text-sm">đ</span></span>
                        <span className="text-sm text-gray-400 line-through leading-none">{product.gia.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5">đ</span></span>
                      </>
                    ) : (
                      <p className="text-xl font-black text-[#1e3a8a] leading-none">
                        {product.gia.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5 text-sm">đ</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-auto">
                    <Link to={`/san-pham/${product.id}`} className="w-full bg-[#1e3a8a] hover:bg-blue-800 text-white text-[11px] md:text-sm font-bold py-2.5 rounded transition-colors uppercase text-center flex items-center justify-center shadow-sm">
                      Xem nhanh
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-center mt-6">
          <Link to="/san-pham" className="px-8 py-2.5 bg-white border-2 border-blue-900 text-blue-900 font-bold rounded hover:bg-blue-900 hover:text-white transition-colors uppercase tracking-widest text-sm">
            Xem tất cả sản phẩm
          </Link>
        </div>
      </div>

      {/* Promotions Section */}
      {/* Promotions Section */}
      {promotions.length > 0 && (
        <div className="flex flex-col gap-6 mt-16 px-2 md:px-4">
          <div className="flex items-center justify-center">
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
            <div className="px-4 flex flex-col items-center">
              <h2 className="text-xl md:text-2xl font-extrabold text-blue-950 uppercase tracking-widest text-center whitespace-nowrap">
                Khuyến Mãi Đặc Biệt
              </h2>
              <p className="text-slate-500 mt-1 text-xs md:text-sm text-center">Cơ hội mua sắm với mức giá ưu đãi</p>
            </div>
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {promotions.map(promo => (
              <div key={promo.id} className="bg-gradient-to-br from-[#1e3a8a] to-[#2b4c9e] rounded-xl p-6 flex flex-col items-start gap-4 hover:shadow-xl hover:-translate-y-1 transition-all relative overflow-hidden group border border-[#1e3a8a]/50">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-32 h-32 text-white transform rotate-12 -translate-y-6 translate-x-6" fill="currentColor" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
                </div>
                <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
                <div className="absolute top-10 right-10 w-24 h-24 bg-blue-400/20 rounded-full blur-xl pointer-events-none"></div>
                
                <div className="relative z-10 mb-2 flex-1 w-full">
                  <h3 className="font-extrabold text-xl text-white leading-snug line-clamp-2 drop-shadow-sm mb-2" title={`Ưu đãi mã ${promo.ma_code}`}>Ưu đãi mã: {promo.ma_code}</h3>
                  <p className="text-sm text-white/90 line-clamp-2 leading-relaxed">
                    {promo.ap_dung_cho_danh_muc ? `Áp dụng cho ${promo.ap_dung_cho_danh_muc}. ` : 'Áp dụng cho toàn bộ sản phẩm. '}
                    {promo.dieu_kien_don_hang > 0 && `Đơn tối thiểu ${promo.dieu_kien_don_hang.toLocaleString('vi-VN')}₫.`}
                  </p>
                </div>
                
                <div className="mt-auto relative z-10 w-full border-t border-white/20 pt-4 mt-2 flex justify-between items-center">
                  <span className="text-base font-black text-[#1e3a8a] tracking-wider bg-white px-4 py-2 rounded-lg shadow-sm">
                    MÃ: {promo.ma_code}
                  </span>
                  {promo.giam_gia && (
                    <span className="text-5xl font-black text-white drop-shadow-md">
                      -{promo.giam_gia}%
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Features/Promises Section */}
      <div className="flex flex-col gap-6 mt-16 px-2 md:px-4">
        <div className="flex items-center justify-center">
          <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
          <div className="px-4 flex flex-col items-center">
            <h2 className="text-xl md:text-2xl font-extrabold text-blue-950 uppercase tracking-widest text-center whitespace-nowrap">
              An Tâm Mua Sắm Tại VR-Store
            </h2>
          </div>
          <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-10 px-2 lg:px-0">
          {/* Card 1 */}
          <div className="relative bg-[#f6f8fb] border-b-[3px] border-[#1e3a8a] px-4 pt-10 pb-6 rounded-t-sm flex flex-col items-center text-center mt-6 lg:mt-0">
            <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-white rounded-full p-2 border-4 border-white shadow-sm">
              <svg className="w-10 h-10 text-[#1e3a8a]" fill="currentColor" viewBox="0 0 24 24"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
            </div>
            <h3 className="font-bold text-[15px] text-[#1e3a8a] uppercase mb-2">Miễn Phí Vận Chuyển</h3>
            <p className="text-slate-700 text-sm">Toàn miền nam</p>
          </div>
          
          {/* Card 2 */}
          <div className="relative bg-[#f6f8fb] border-b-[3px] border-[#1e3a8a] px-4 pt-10 pb-6 rounded-t-sm flex flex-col items-center text-center mt-6 lg:mt-0">
            <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-white rounded-full p-2 border-4 border-white shadow-sm">
              <svg className="w-10 h-10 text-[#1e3a8a]" fill="currentColor" viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
            </div>
            <h3 className="font-bold text-[15px] text-[#1e3a8a] uppercase mb-2">Hỗ Trợ Lắp Đặt</h3>
            <p className="text-slate-700 text-sm">Toàn miền nam</p>
          </div>

          {/* Card 3 */}
          <div className="relative bg-[#f6f8fb] border-b-[3px] border-[#1e3a8a] px-4 pt-10 pb-6 rounded-t-sm flex flex-col items-center text-center mt-6 lg:mt-0">
            <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-white rounded-full p-2 border-4 border-white shadow-sm">
              <svg className="w-10 h-10 text-[#1e3a8a]" fill="currentColor" viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .43-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.49-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
            </div>
            <h3 className="font-bold text-[15px] text-[#1e3a8a] uppercase mb-2">Bảo Hành Dài Hạn</h3>
            <p className="text-slate-700 text-sm">Trực tiếp từ đội ngũ kỹ thuật của hãng</p>
          </div>

          {/* Card 4 */}
          <div className="relative bg-[#f6f8fb] border-b-[3px] border-[#1e3a8a] px-4 pt-10 pb-6 rounded-t-sm flex flex-col items-center text-center mt-6 lg:mt-0">
            <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-white rounded-full p-2 border-4 border-white shadow-sm">
              <svg className="w-10 h-10 text-[#1e3a8a]" fill="currentColor" viewBox="0 0 24 24"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>
            </div>
            <h3 className="font-bold text-[15px] text-[#1e3a8a] uppercase mb-2">Bảo Trì Trọn Đời</h3>
            <p className="text-slate-700 text-sm">Tất cả các dòng sản phẩm</p>
          </div>
        </div>
      </div>

      {/* News/Articles Slider Section */}
      {posts.length > 0 && (
        <div className="flex flex-col gap-6 mt-16 mb-8 px-2 md:px-4">
          <div className="flex items-center justify-center">
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
            <div className="px-4 flex flex-col items-center">
              <h2 className="text-xl md:text-2xl font-extrabold text-blue-950 uppercase tracking-widest text-center whitespace-nowrap">
                Cẩm Nang Nội Thất
              </h2>
              <p className="text-slate-500 mt-1 text-xs md:text-sm text-center">Xu hướng và kiến thức không gian sống</p>
            </div>
            <div className="flex-1 h-[4px] border-y border-blue-900/60 max-w-[200px] md:max-w-[400px]"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pt-4">
            {posts.filter(p => p.hien_thi_home === 1).slice(0, 4).map(post => (
              <Link key={post.id} to={`/blog/${post.id}`} className="relative rounded-md overflow-hidden group block aspect-[2/1] shadow-md hover:shadow-xl transition-all bg-gray-900">
                <div className="absolute inset-0">
                   {post.hinh_anh_url ? (
                     <img src={post.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${post.hinh_anh_url}` : post.hinh_anh_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-gray-500 bg-slate-800">
                       <svg className="w-16 h-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                     </div>
                   )}
                </div>
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
                
                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                   <h3 className="font-bold text-white text-xl md:text-2xl line-clamp-3 leading-snug drop-shadow-md group-hover:text-blue-100 transition-colors">
                     {post.tom_tat || post.tieu_de}
                   </h3>
                   <div className="mt-3 flex items-center gap-2 text-white/80 text-sm font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                     <span className="uppercase tracking-widest text-xs">Xem chi tiết</span>
                     <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                   </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="flex justify-center mt-6">
            <Link to="/blog" className="px-8 py-2.5 bg-white border-2 border-blue-900 text-blue-900 font-bold rounded hover:bg-blue-900 hover:text-white transition-colors uppercase tracking-widest text-sm">
              Xem tất cả bài viết
            </Link>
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
