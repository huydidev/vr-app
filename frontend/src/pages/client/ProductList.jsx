import { API_URL } from '../../config';
import { Link, useSearchParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const [activeLoaiSP, setActiveLoaiSP] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [isLoaiSPOpen, setIsLoaiSPOpen] = useState(false);
  const [isPriceOpen, setIsPriceOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category");
  const loaiSPParam = searchParams.get("loaiSP");

  // Reset trang về 1 khi có thay đổi bộ lọc
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeLoaiSP, priceRange, sortOrder, query]);

  // Đồng bộ activeCategory và activeLoaiSP với URL parameter
  useEffect(() => {
    if (categoryParam) {
      setActiveCategory(categoryParam);
    } else {
      setActiveCategory("Tất cả");
    }
    
    if (loaiSPParam) {
      setActiveLoaiSP(loaiSPParam);
    } else {
      setActiveLoaiSP("Tất cả"); // Reset loại sp khi đổi danh mục
    }
  }, [categoryParam, loaiSPParam]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const url = query 
          ? `${API_URL}/api/products?q=${encodeURIComponent(query)}`
          : `${API_URL}/api/products`;
        
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (error) {
        console.error("Lỗi khi tải sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [query]);

  const CATEGORIES = ["Tất cả", ...new Set(products.map((p) => p.danh_muc))];
  const LOAI_SP = ["Tất cả", ...new Set(products
    .filter(p => activeCategory === "Tất cả" || p.danh_muc === activeCategory)
    .map((p) => p.loai_san_pham)
    .filter(Boolean)
  )];

  const filtered = useMemo(() => {
    let result = products;
    
    // Lọc theo danh mục
    if (activeCategory !== "Tất cả") {
      result = result.filter((p) => p.danh_muc === activeCategory);
    }

    // Lọc theo dòng sản phẩm
    if (activeLoaiSP !== "Tất cả") {
      result = result.filter((p) => p.loai_san_pham === activeLoaiSP);
    }

    // Lọc theo giá
    if (priceRange !== "all") {
      result = result.filter((p) => {
        if (priceRange === "under1m") return p.gia < 1000000;
        if (priceRange === "1m-5m") return p.gia >= 1000000 && p.gia <= 5000000;
        if (priceRange === "5m-15m") return p.gia > 5000000 && p.gia <= 15000000;
        if (priceRange === "over15m") return p.gia > 15000000;
        return true;
      });
    }

    // Sắp xếp
    if (sortOrder === "price_asc") {
      result = [...result].sort((a, b) => a.gia - b.gia);
    } else if (sortOrder === "price_desc") {
      result = [...result].sort((a, b) => b.gia - a.gia);
    } else {
      // Mặc định newest, lấy theo ID hoặc giữ nguyên thứ tự ban đầu vì data từ backend đã order by tạo mới
      // Nếu có trường thoi_gian_tao thì sort theo thoi_gian_tao DESC, ở đây ta giữ nguyên thứ tự ban đầu
    }

    return result;
  }, [products, activeCategory, activeLoaiSP, priceRange, sortOrder]);

  if (loading) return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
      <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 text-sm font-medium tracking-wide animate-pulse">Đang tải sản phẩm...</p>
    </div>
  );

  return (
    <div className="pb-12 pt-6 relative">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters (Desktop) */}
        <aside className="hidden lg:block w-64 flex-none space-y-8 sticky top-[100px] h-[calc(100vh-100px)] overflow-y-auto no-scrollbar pb-12">
          
          {/* Category Filter */}
          <div>
            <button 
              onClick={() => setIsCatOpen(!isCatOpen)}
              className="w-full flex items-center justify-between font-bold text-slate-900 mb-4 text-base uppercase tracking-wider"
            >
              Danh mục
              <svg className={`w-5 h-5 text-gray-400 transition-transform ${isCatOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {isCatOpen && (
              <ul className="space-y-4 animate-fade-in">
                {CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="category"
                        checked={activeCategory === cat}
                        onChange={() => {
                          setActiveCategory(cat);
                          setActiveLoaiSP("Tất cả");
                        }}
                        className="hidden" 
                      />
                      <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${activeCategory === cat ? 'border-blue-600' : 'border-gray-400 group-hover:border-blue-500'}`}>
                        {activeCategory === cat && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                      </div>
                      <span className={`text-[15px] transition-colors ${activeCategory === cat ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>
                        {cat}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Dòng sản phẩm Filter (chỉ hiện khi có dòng sản phẩm) */}
          {LOAI_SP.length > 1 && (
            <div className="border-t border-gray-100 pt-6">
              <button 
                onClick={() => setIsLoaiSPOpen(!isLoaiSPOpen)}
                className="w-full flex items-center justify-between font-bold text-slate-900 mb-4 text-base uppercase tracking-wider"
              >
                Dòng sản phẩm
                <svg className={`w-5 h-5 text-gray-400 transition-transform ${isLoaiSPOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              {isLoaiSPOpen && (
                <ul className="space-y-4 animate-fade-in">
                  {LOAI_SP.map((loai) => (
                    <li key={loai}>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input 
                          type="radio" 
                          name="loaiSP"
                          checked={activeLoaiSP === loai}
                          onChange={() => setActiveLoaiSP(loai)}
                          className="hidden" 
                        />
                        <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${activeLoaiSP === loai ? 'border-blue-600' : 'border-gray-400 group-hover:border-blue-500'}`}>
                          {activeLoaiSP === loai && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                        </div>
                        <span className={`text-[15px] transition-colors ${activeLoaiSP === loai ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>
                          {loai}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Price Filter */}
          <div className="border-t border-gray-100 pt-6">
            <button 
              onClick={() => setIsPriceOpen(!isPriceOpen)}
              className="w-full flex items-center justify-between font-bold text-slate-900 mb-4 text-base uppercase tracking-wider"
            >
              Mức giá
              <svg className={`w-5 h-5 text-gray-400 transition-transform ${isPriceOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {isPriceOpen && (
              <ul className="space-y-4 animate-fade-in">
                {[
                  { id: "all", label: "Tất cả mức giá" },
                  { id: "under1m", label: "Dưới 1.000.000đ" },
                  { id: "1m-5m", label: "Từ 1 - 5 triệu" },
                  { id: "5m-15m", label: "Từ 5 - 15 triệu" },
                  { id: "over15m", label: "Trên 15 triệu" }
                ].map((range) => (
                  <li key={range.id}>
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="price"
                        checked={priceRange === range.id}
                        onChange={() => setPriceRange(range.id)}
                        className="hidden" 
                      />
                      <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${priceRange === range.id ? 'border-blue-600' : 'border-gray-400 group-hover:border-blue-500'}`}>
                        {priceRange === range.id && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                      </div>
                      <span className={`text-[15px] transition-colors ${priceRange === range.id ? 'text-blue-600 font-medium' : 'text-slate-600 group-hover:text-slate-900'}`}>
                        {range.label}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
          
        </aside>

        {/* Main Content (Products Grid) */}
        <main className="flex-1">
          {/* Sắp xếp ghim ở đầu danh sách sản phẩm */}
          <div className="sticky top-[72px] z-40 bg-white/95 backdrop-blur py-3 mb-6 flex justify-between lg:justify-end border-b border-gray-100 -mx-4 px-4 sm:mx-0 sm:px-0">
            {/* Nút lọc Mobile */}
            <button 
              onClick={() => setIsFilterModalOpen(true)}
              className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
              Lọc
            </button>

            <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
              <label className="text-sm font-medium text-slate-600 flex-none hidden sm:block">Sắp xếp theo:</label>
              <select 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                className="text-sm font-medium text-slate-800 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá: Thấp đến Cao</option>
                <option value="price_desc">Giá: Cao đến Thấp</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center bg-gray-50 rounded border border-gray-200">
              <svg className="w-12 h-12 mx-auto text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              <h3 className="text-lg font-semibold text-slate-800">Không tìm thấy sản phẩm</h3>
              <p className="text-slate-500 text-sm mt-1">Vui lòng thử điều chỉnh bộ lọc hoặc từ khóa khác.</p>
              <button 
                onClick={() => { setActiveCategory("Tất cả"); setPriceRange("all"); }}
                className="mt-4 px-4 py-2 bg-white border border-gray-300 text-sm font-medium rounded hover:bg-gray-50 text-slate-700"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.slice((currentPage - 1) * 20, currentPage * 20).map((product) => (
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

              {/* Phân trang */}
              {Math.ceil(filtered.length / 20) > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2">
                  <button 
                    onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 border border-gray-200 rounded text-sm text-slate-600 disabled:opacity-50 hover:bg-gray-50"
                  >
                    Trước
                  </button>
                  {Array.from({length: Math.ceil(filtered.length / 20)}).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => { setCurrentPage(i + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className={`w-8 h-8 flex items-center justify-center rounded text-sm font-medium ${currentPage === i + 1 ? 'bg-blue-600 text-white' : 'border border-gray-200 text-slate-600 hover:bg-gray-50'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button 
                    onClick={() => { setCurrentPage(p => Math.min(Math.ceil(filtered.length / 20), p + 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    disabled={currentPage === Math.ceil(filtered.length / 20)}
                    className="px-3 py-1.5 border border-gray-200 rounded text-sm text-slate-600 disabled:opacity-50 hover:bg-gray-50"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-white lg:hidden animate-fade-in">
          {/* Header Modal */}
          <div className="flex items-center p-4 border-b border-gray-100 bg-white relative">
            <h2 className="text-lg font-bold text-slate-800 w-full text-center">Tất cả bộ lọc</h2>
            <button 
              onClick={() => setIsFilterModalOpen(false)} 
              className="absolute right-4 px-3 py-1.5 border border-gray-200 rounded text-sm font-medium text-slate-700 flex items-center gap-1 hover:bg-slate-50 transition-colors bg-white"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              Đóng
            </button>
          </div>
          
          {/* Body Modal */}
          <div className="flex-1 overflow-y-auto p-4 space-y-8 pb-24 bg-slate-50">
            {/* Danh mục (Hãng) */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 text-base">Danh mục</h3>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat} 
                    onClick={() => {setActiveCategory(cat); setActiveLoaiSP('Tất cả')}} 
                    className={`px-4 py-2 text-sm rounded border transition-colors ${activeCategory === cat ? 'border-blue-600 text-blue-700 bg-blue-50 font-semibold' : 'border-gray-200 text-slate-700 bg-white hover:border-gray-300'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Dòng sản phẩm (Loại sản phẩm) */}
            {LOAI_SP.length > 1 && (
              <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4 text-base">Loại sản phẩm</h3>
                <div className="flex flex-wrap gap-2">
                  {LOAI_SP.map(loai => (
                    <button 
                      key={loai} 
                      onClick={() => setActiveLoaiSP(loai)} 
                      className={`px-4 py-2 text-sm rounded border transition-colors ${activeLoaiSP === loai ? 'border-blue-600 text-blue-700 bg-blue-50 font-semibold' : 'border-gray-200 text-slate-700 bg-white hover:border-gray-300'}`}
                    >
                      {loai}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Giá */}
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 text-base">Giá</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "all", label: "Tất cả mức giá" },
                  { id: "under1m", label: "Dưới 1.000.000đ" },
                  { id: "1m-5m", label: "Từ 1 - 5 triệu" },
                  { id: "5m-15m", label: "Từ 5 - 15 triệu" },
                  { id: "over15m", label: "Trên 15 triệu" }
                ].map(range => (
                  <button 
                    key={range.id} 
                    onClick={() => setPriceRange(range.id)} 
                    className={`px-4 py-2 text-sm rounded border transition-colors ${priceRange === range.id ? 'border-blue-600 text-blue-700 bg-blue-50 font-semibold' : 'border-gray-200 text-slate-700 bg-white hover:border-gray-300'}`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Modal */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 flex gap-4 shadow-[0_-4px_10px_-2px_rgba(0,0,0,0.1)] pb-8 z-10">
            <button 
              onClick={() => {setActiveCategory('Tất cả'); setActiveLoaiSP('Tất cả'); setPriceRange('all');}} 
              className="flex-1 py-3.5 text-red-600 bg-white border border-red-500 rounded-lg font-bold text-base hover:bg-red-50 transition-colors"
            >
              Bỏ chọn
            </button>
            <button 
              onClick={() => setIsFilterModalOpen(false)} 
              className="flex-[2] py-3.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-base shadow-md shadow-blue-600/20 transition-all"
            >
              Xem {filtered.length} kết quả
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
