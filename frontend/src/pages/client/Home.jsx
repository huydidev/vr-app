import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { btn } from "../../theme";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products`);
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
    fetchProducts();
  }, []);

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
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
                    <p className="text-base font-bold text-slate-900">
                      {product.gia.toLocaleString("vi-VN")} <span className="text-xs font-semibold text-gray-500">₫</span>
                    </p>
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
