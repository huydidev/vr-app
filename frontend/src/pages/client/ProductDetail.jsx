import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from '@/hooks/useAuth';
import Viewer3D from "@/components/product/Viewer3d";
import ARViewer from "@/components/product/Arviewer";
import ModeToggle from "@/components/product/Modetoggle";
import WebXRViewer from "@/components/product/WebXRViewer";

function isIOSDevice() {
  return (
    [
      'iPad Simulator',
      'iPhone Simulator',
      'iPod Simulator',
      'iPad',
      'iPhone',
      'iPod'
    ].includes(navigator.platform)
    || (navigator.userAgent.includes("Mac") && "ontouchend" in document)
  );
}

function ViewerPanel({ mode, product, color }) {
  if (mode === "3d" && product.has_3d === 1) {
    const modelUrl = product.mo_hinh_url || "/models/sofadabo.glb";
    return <Viewer3D modelUrl={modelUrl} color={color} />;
  }
  if (mode === "ar" && product.has_3d === 1) {
    const isIOS = isIOSDevice();
    if (isIOS) {
      const iosModelUrl = product.ios_mo_hinh_url || "/models/sofadabo.usdz";
      return <ARViewer iosModelUrl={iosModelUrl} product={product} />;
    }
    const modelUrl = product.mo_hinh_url || "/models/sofadabo.glb";
    return <WebXRViewer modelUrl={modelUrl} />;
  }
  return (
    <div className="w-full h-full bg-slate-100 flex items-center justify-center overflow-hidden">
      {product.hinh_anh_url ? (
        <img src={product.hinh_anh_url} alt={product.ten} className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
      ) : (
        <span className="text-slate-400 font-medium tracking-widest uppercase text-sm">Chưa có hình ảnh</span>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("image");
  const [addingToCart, setAddingToCart] = useState(false);
  const [selectedColor, setSelectedColor] = useState(null);
  const [showQR, setShowQR] = useState(false);
  
  const AR_COLORS = [
    { name: 'Mặc định', value: null },
    { name: 'Đỏ Ruby', value: '#991b1b' },
    { name: 'Xanh Navy', value: '#1e3a8a' },
    { name: 'Xám Titan', value: '#475569' }
  ];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Lỗi khi tải chi tiết:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!token) {
      alert("Vui lòng đăng nhập để thêm vào giỏ hàng");
      navigate('/login');
      return;
    }

    setAddingToCart(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ san_pham_id: product.id, so_luong: 1 })
      });

      if (res.ok) {
        alert("Đã thêm sản phẩm vào giỏ hàng!");
      } else {
        alert("Lỗi khi thêm vào giỏ hàng");
      }
    } catch (error) {
      console.error("Lỗi:", error);
      alert("Lỗi hệ thống");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium tracking-wide animate-pulse">Đang nạp mô hình 3D...</p>
    </div>
  );

  if (!product) {
    return (
      <div className="text-center py-32 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
        <p className="text-xl font-bold text-slate-700">Không tìm thấy sản phẩm</p>
        <Link to="/" className="inline-block mt-4 text-blue-600 hover:text-blue-800 font-bold underline underline-offset-4">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-6">
        <Link to="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link>
        <span>/</span>
        <span className="text-blue-600 font-medium">{product.danh_muc}</span>
        <span>/</span>
        <span className="text-slate-900 truncate max-w-[200px]">{product.ten}</span>
      </nav>

      {/* Split Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* Left: 3D Viewer (Sticky) */}
        <div className="lg:col-span-7 relative">
          <div className="sticky top-24 space-y-4">
            <div className="relative w-full aspect-square lg:aspect-[4/3] rounded-md overflow-hidden border border-gray-200 bg-gray-50">
              <div className="relative z-10 w-full h-full">
                <ViewerPanel mode={mode} product={product} color={selectedColor} />
              </div>
              
              {/* Nút QR Code AR cho Desktop */}
              {product.has_3d === 1 && (
                <div className="absolute top-4 right-4 z-30 hidden lg:block">
                  <button 
                    onClick={() => setShowQR(true)}
                    className="p-2.5 bg-white border border-gray-200 shadow-sm rounded text-slate-600 hover:text-blue-600 hover:border-blue-600 transition-colors"
                    title="Quét QR để xem AR trên điện thoại"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" /></svg>
                  </button>
                </div>
              )}
            </div>
            
            {product.has_3d === 1 && (
              <div className="flex flex-col items-center gap-4 mt-6">
                <ModeToggle mode={mode} onChange={setMode} />
                
                {/* 3D Color Configurator */}
                {mode === '3d' && (
                  <div className="flex gap-2 p-2 bg-slate-100 rounded-full border border-slate-200">
                    {AR_COLORS.map(c => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.value)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === c.value ? 'border-slate-800 scale-110' : 'border-transparent hover:scale-105'}`}
                        style={{ backgroundColor: c.value || '#e2e8f0' }}
                        title={c.name}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Modal QR Code */}
        {showQR && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowQR(false)}>
            <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Trải nghiệm AR</h3>
              <p className="text-sm text-slate-500 mb-6">Sử dụng camera điện thoại quét mã QR bên dưới để xem mô hình 3D trong không gian thực của bạn.</p>
              
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 inline-block mb-6">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href)}`} 
                  alt="QR Code"
                  className="w-48 h-48 mix-blend-multiply"
                />
              </div>
              
              <button 
                onClick={() => setShowQR(false)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {/* Right: Product Info (Scrollable) */}
        <div className="lg:col-span-5 flex flex-col pt-4">
          <div className="inline-flex items-center px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wide w-fit mb-4">
            {product.danh_muc}
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
            {product.ten}
          </h1>
          
          <div className="flex items-end gap-3 mb-8 pb-6 border-b border-gray-200">
            <p className="text-3xl font-bold text-red-600 tracking-tight">
              {product.gia.toLocaleString("vi-VN")} <span className="text-xl text-slate-500 font-bold">₫</span>
            </p>
            {product.ton_kho > 0 ? (
              <span className="text-sm font-medium text-blue-600 mb-1 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Còn {product.ton_kho} sản phẩm
              </span>
            ) : (
              <span className="text-sm font-medium text-red-500 mb-1 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Hết hàng
              </span>
            )}
          </div>

          <div className="prose prose-slate prose-p:leading-relaxed text-slate-600 mb-10">
            <p>{product.mo_ta || "Thiết kế hiện đại, chất liệu cao cấp mang lại vẻ đẹp vượt thời gian cho không gian sống của bạn. Trải nghiệm xem mô hình 3D AR ngay tại nhà."}</p>
          </div>

          <div className="bg-gray-50 p-6 rounded border border-gray-200 mb-10">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
              Thông số kỹ thuật
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Mã sản phẩm</span>
                <span className="font-bold text-slate-900 font-mono">{product.id.split('-')[0].toUpperCase()}</span>
              </li>
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Công nghệ AR</span>
                <span className="font-bold text-slate-900">
                  {product.has_3d === 1 ? (
                    <span className="flex items-center gap-1.5 text-blue-600">
                      Hỗ trợ WebXR
                    </span>
                  ) : "Chưa hỗ trợ"}
                </span>
              </li>
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Tình trạng</span>
                <span className="font-bold text-slate-900">{product.ton_kho > 0 ? `Sẵn sàng giao (${product.ton_kho})` : "Tạm hết"}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto pt-6 border-t border-gray-200 sticky bottom-0 bg-white/90 backdrop-blur p-4 rounded-md shadow-sm border mt-4">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.ton_kho <= 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base py-3.5 px-8 rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2 group disabled:cursor-not-allowed"
            >
              {addingToCart ? (
                "Đang xử lý..."
              ) : product.ton_kho <= 0 ? (
                "Hết hàng"
              ) : (
                <>
                  Thêm vào giỏ
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </>
              )}
            </button>
            <button className="sm:w-16 h-[52px] bg-white border border-gray-300 text-slate-500 hover:text-red-500 hover:border-red-500 rounded flex items-center justify-center transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
