import { API_URL } from '../../config';
import { Link, useSearchParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("Tất cả");
  const [priceRange, setPriceRange] = useState("all");
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const categoryParam = searchParams.get("category");

  // Đồng bộ activeCategory với URL parameter
  useEffect(() => {
    if (categoryParam) {
      setActiveCategory(categoryParam);
    } else {
      setActiveCategory("Tất cả");
    }
  }, [categoryParam]);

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

  const filtered = useMemo(() => {
    let result = products;
    
    // Lọc theo danh mục
    if (activeCategory !== "Tất cả") {
      result = result.filter((p) => p.danh_muc === activeCategory);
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

    return result;
  }, [products, activeCategory, priceRange]);

  if (loading) return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4">
      <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 text-sm font-medium tracking-wide animate-pulse">Đang tải sản phẩm...</p>
    </div>
  );

  return (
    <div className="pb-12">
      {/* Breadcrumb / Title */}
      <div className="py-6 border-b border-gray-100 mb-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            {query ? `Kết quả tìm kiếm: "${query}"` : 'Tất cả Sản phẩm'}
          </h1>
          <p className="text-slate-500 text-sm">
            {query 
              ? `Tìm thấy ${filtered.length} sản phẩm phù hợp.`
              : `Hiển thị ${filtered.length} sản phẩm từ VR-Store.`}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 flex-none space-y-8">
          
          {/* Category Filter */}
          <div>
            <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider">Danh mục</h3>
            <ul className="space-y-2.5">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="radio" 
                      name="category"
                      checked={activeCategory === cat}
                      onChange={() => setActiveCategory(cat)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" 
                    />
                    <span className={`text-sm transition-colors ${activeCategory === cat ? 'text-blue-700 font-semibold' : 'text-slate-600 group-hover:text-slate-900'}`}>
                      {cat}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Price Filter */}
          <div>
            <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider">Mức giá</h3>
            <ul className="space-y-2.5">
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
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" 
                    />
                    <span className={`text-sm transition-colors ${priceRange === range.id ? 'text-blue-700 font-semibold' : 'text-slate-600 group-hover:text-slate-900'}`}>
                      {range.label}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
          
        </aside>

        {/* Main Content (Products Grid) */}
        <main className="flex-1">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => (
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
        </main>
      </div>
    </div>
  );
}
