import { API_URL } from '../../config';
import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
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

function ViewerPanel({ mode, product, color, onAddToCart }) {
  if (mode === "3d" && product.has_3d === 1) {
    const modelUrl = product.mo_hinh_url || "/models/sofadabo.glb";
    return <Viewer3D modelUrl={modelUrl} color={color} />;
  }
  if (mode === "ar" && product.has_3d === 1) {
    const isIOS = isIOSDevice();
    if (isIOS) {
      const iosModelUrl = product.ios_mo_hinh_url || "/models/sofadabo.usdz";
      return <ARViewer iosModelUrl={iosModelUrl} product={product} onAddToCart={onAddToCart} />;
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
  const [selectedColor, setSelectedColor] = useState(null); // AR Color
  const [showQR, setShowQR] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const AR_COLORS = [
    { name: 'Mặc định', value: null },
    { name: 'Đỏ Ruby', value: '#991b1b' },
    { name: 'Xanh Navy', value: '#1e3a8a' },
    { name: 'Xám Titan', value: '#475569' }
  ];

  // Logic bóc tách Phân loại & Cấu hình
  const { sizes, colors, materials } = useMemo(() => {
    if (!product || !product.ds_phan_loai || product.ds_phan_loai.length === 0) {
      return { sizes: [], colors: [], materials: [] };
    }
    const sizeMap = new Map();
    const colorMap = new Map();
    const materialMap = new Map();

    product.ds_phan_loai.forEach(cfg => {
      cfg.kich_thuoc?.forEach(k => { if (k.id && !sizeMap.has(k.id)) sizeMap.set(k.id, k); });
      cfg.mau_sac?.forEach(m => { if (m.id && !colorMap.has(m.id)) colorMap.set(m.id, m); });
      cfg.chat_lieu?.forEach(c => { if (c.id && !materialMap.has(c.id)) materialMap.set(c.id, c); });
    });

    return {
      sizes: Array.from(sizeMap.values()),
      colors: Array.from(colorMap.values()),
      materials: Array.from(materialMap.values())
    };
  }, [product]);

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVarColor, setSelectedVarColor] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  useEffect(() => {
    if (sizes.length > 0 && !selectedSize) setSelectedSize(sizes[0]);
    if (colors.length > 0 && !selectedVarColor) setSelectedVarColor(colors[0]);
    if (materials.length > 0 && !selectedMaterial) setSelectedMaterial(materials[0]);
  }, [sizes, colors, materials]);

  const activeVariant = useMemo(() => {
    if (!product || !product.ds_phan_loai || product.ds_phan_loai.length === 0) return null;

    return product.ds_phan_loai.find(cfg => {
      const matchSize = sizes.length === 0 || (cfg.kich_thuoc?.some(k => k.id === selectedSize?.id) ?? false) || (!cfg.kich_thuoc?.length);
      const matchColor = colors.length === 0 || (cfg.mau_sac?.some(m => m.id === selectedVarColor?.id) ?? false) || (!cfg.mau_sac?.length);
      const matchMaterial = materials.length === 0 || (cfg.chat_lieu?.some(c => c.id === selectedMaterial?.id) ?? false) || (!cfg.chat_lieu?.length);

      return matchSize && matchColor && matchMaterial;
    });
  }, [product, sizes, colors, materials, selectedSize, selectedVarColor, selectedMaterial]);

  const { availableColorsForSize, availableMaterialsForSize } = useMemo(() => {
    if (!product || !product.ds_phan_loai || product.ds_phan_loai.length === 0) return { availableColorsForSize: [], availableMaterialsForSize: [] };

    const cMap = new Map();
    const mMap = new Map();

    product.ds_phan_loai.forEach(cfg => {
      const hasSize = !cfg.kich_thuoc?.length || cfg.kich_thuoc.some(k => k.id === selectedSize?.id);
      if (hasSize) {
        cfg.mau_sac?.forEach(m => { if (m.id && !cMap.has(m.id)) cMap.set(m.id, m); });
        cfg.chat_lieu?.forEach(c => { if (c.id && !mMap.has(c.id)) mMap.set(c.id, c); });
      }
    });

    return {
      availableColorsForSize: Array.from(cMap.values()),
      availableMaterialsForSize: Array.from(mMap.values())
    };
  }, [product, selectedSize]);

  const displayPrice = activeVariant ? Number(activeVariant.gia) : (product?.gia || 0);
  const displayStock = activeVariant ? Number(activeVariant.ton_kho) : (product?.ton_kho || 0);
  const promoPercent = product?.phan_tram_giam_gia || 0;

  let displayPromoPrice = null;
  if (promoPercent > 0) {
    if (displayPrice === product?.gia && product?.gia_khuyen_mai) {
      displayPromoPrice = product.gia_khuyen_mai;
    } else {
      let calcDiscount = displayPrice * (promoPercent / 100);
      if (product?.giam_toi_da && calcDiscount > product.giam_toi_da) {
        calcDiscount = product.giam_toi_da;
      }
      displayPromoPrice = displayPrice - calcDiscount;
    }
  }

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
          setSelectedImage(data.hinh_anh_url);

          // Fetch related products
          try {
            const relRes = await fetch(`${API_URL}/api/products`);
            if (relRes.ok) {
              const allProds = await relRes.json();
              const related = allProds.filter(p => p.danh_muc === data.danh_muc && p.id !== data.id).slice(0, 10);
              setRelatedProducts(related);
            }
          } catch (err) {
            console.error("Lỗi khi tải sản phẩm liên quan:", err);
          }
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

    let phan_loai_arr = [];
    if (selectedSize) phan_loai_arr.push(`Size: ${selectedSize.ten}`);
    if (selectedVarColor) phan_loai_arr.push(`Màu: ${selectedVarColor.ten}`);
    if (selectedMaterial) phan_loai_arr.push(`Chất liệu: ${selectedMaterial.ten}`);
    const phan_loai = phan_loai_arr.length > 0 ? phan_loai_arr.join(' - ') : null;

    setAddingToCart(true);
    try {
      const res = await fetch(`${API_URL}/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ san_pham_id: product.id, so_luong: 1, phan_loai })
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
    <div className="pb-12 max-w-[940px] mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 font-medium mb-6 sticky top-[72px] z-40 bg-white/90 backdrop-blur-md py-3 -mx-4 px-4 sm:mx-0 sm:px-0 border-b sm:border-b-0 border-gray-100">
        <Link to="/" className="text-slate-900 hover:text-[#1e3a8a] transition-colors">Trang chủ</Link>
        <span>/</span>
        <span className="text-slate-900 font-medium">{product.danh_muc}</span>
        <span>/</span>
        <span className="text-[#1e3a8a] font-bold truncate max-w-[200px]">{product.ten}</span>
      </nav>

      {/* Split Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

        {/* Left: 3D Viewer (Sticky) */}
        <div className="lg:col-span-7 relative">
          <div className="sticky top-24 space-y-4">
            <div className="relative w-full aspect-square lg:aspect-[4/3] rounded-md overflow-hidden border border-gray-200 bg-gray-50">
              <div className="relative z-10 w-full h-full">
                <ViewerPanel mode={mode} product={{ ...product, hinh_anh_url: selectedImage || product.hinh_anh_url }} color={selectedColor} onAddToCart={handleAddToCart} />
              </div>

              {/* 3D Color Configurator bên trong khung ảnh (Góc dưới giữa) */}
              {mode === '3d' && product.has_3d === 1 && (
                <div className="absolute bottom-4 left-0 right-0 z-30 flex justify-center gap-2 px-4 pointer-events-none">
                  <div className="flex gap-2 p-2 bg-white/60 backdrop-blur-md rounded-full border border-white/50 shadow-sm pointer-events-auto">
                    {AR_COLORS.map(c => (
                      <button
                        key={c.name}
                        onClick={() => setSelectedColor(c.value)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === c.value ? 'border-slate-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                        style={{ backgroundColor: c.value || '#e2e8f0' }}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Gallery Thumbnails bên trong khung ảnh (Dưới cùng) */}
              {mode === "image" && (product.ds_hinh_anh?.length > 0 || product.hinh_anh_url) && (
                <div className="absolute bottom-4 left-0 right-0 z-30 flex justify-center gap-2 overflow-x-auto px-4 scrollbar-hide">
                  <div className="flex gap-2 p-2 bg-white/60 backdrop-blur-md rounded-xl border border-white/50 shadow-sm">
                    {product.hinh_anh_url && (
                      <button
                        onClick={() => setSelectedImage(product.hinh_anh_url)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${(!selectedImage || selectedImage === product.hinh_anh_url) ? 'border-blue-600 shadow-md scale-105' : 'border-transparent opacity-80 hover:opacity-100'}`}
                      >
                        <img src={product.hinh_anh_url} className="w-full h-full object-cover" alt="Main" />
                      </button>
                    )}
                    {product.ds_hinh_anh && product.ds_hinh_anh.map((url, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(url)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === url ? 'border-blue-600 shadow-md scale-105' : 'border-transparent opacity-80 hover:opacity-100'}`}
                      >
                        <img src={url} className="w-full h-full object-cover" alt={`Gallery ${idx}`} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mode Toggle ở phía dưới ảnh */}
            {product.has_3d === 1 && (
              <div className="flex justify-center mt-4">
                <ModeToggle mode={mode} onChange={setMode} />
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
        <div className="lg:col-span-5 flex flex-col pt-4 h-full">
          <div className="flex items-center gap-2 mb-4">
            <div className="inline-flex items-center px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-bold uppercase tracking-wide w-fit">
              {product.danh_muc}
            </div>
            {product.bao_hanh > 0 && (
              <div className="inline-flex items-center px-3 py-1 rounded border border-blue-200 bg-blue-50 text-[#1e3a8a] text-xs font-bold uppercase tracking-wide w-fit">
                <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                Bảo hành {product.bao_hanh >= 12 && product.bao_hanh % 12 === 0 ? `${product.bao_hanh / 12} năm` : `${product.bao_hanh} tháng`}
              </div>
            )}
            {product.phan_tram_giam_gia && (
              <div className="inline-flex items-center px-3 py-1 rounded bg-blue-600 text-white text-xs font-bold uppercase tracking-wide w-fit shadow-sm">
                SALE {product.phan_tram_giam_gia}%
              </div>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
            {product.ten}
          </h1>

          <div className="flex flex-col mb-8 pb-6 border-b border-gray-200">
            {displayPromoPrice ? (
              <div className="flex flex-col">
                <p className="text-[32px] font-bold text-[#d70018] tracking-tight">
                  {displayPromoPrice.toLocaleString("vi-VN")}<span className="underline decoration-2 ml-1 text-xl font-medium">đ</span>
                </p>
                <span className="text-base text-gray-400 line-through mt-1">{displayPrice.toLocaleString("vi-VN")}<span className="underline decoration-1 ml-0.5">đ</span></span>
              </div>
            ) : (
              <p className="text-[32px] font-bold text-slate-900 tracking-tight">
                {displayPrice.toLocaleString("vi-VN")}<span className="underline decoration-2 ml-1 text-xl font-medium">đ</span>
              </p>
            )}
            {displayStock > 0 ? (
              <span className="text-sm font-medium text-blue-600 mb-1 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Còn hàng
              </span>
            ) : (
              <span className="text-sm font-medium text-blue-500 mb-1 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Hết hàng
              </span>
            )}
          </div>

          {/* Các tùy chọn (Kích thước & Màu sắc & Vật liệu động) */}
          <div className="flex flex-col gap-5 mb-8">
            {sizes.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">Kích thước</h4>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(s => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 text-sm font-medium border-2 rounded-lg transition-colors ${selectedSize?.id === s.id ? 'border-[#1e3a8a] text-[#1e3a8a] bg-blue-50 shadow-sm' : 'border-gray-200 text-gray-500 hover:border-[#1e3a8a] hover:text-[#1e3a8a]'}`}
                    >
                      {s.ten} {s.gia_tri && `(${s.gia_tri})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {colors.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">Màu sắc</h4>
                <div className="flex flex-wrap gap-4 px-1 py-1">
                  {colors.map(c => {
                    const isHex = c.gia_tri && c.gia_tri.startsWith('#');
                    return (
                      <button
                        key={c.id}
                        onClick={() => setSelectedVarColor(c)}
                        title={c.ten}
                        className={`group relative flex items-center justify-center rounded-full transition-all ${selectedVarColor?.id === c.id ? 'ring-2 ring-offset-2 ring-[#1e3a8a] scale-110 shadow-md' : 'ring-1 ring-gray-300 hover:ring-gray-400 hover:scale-105'}`}
                        style={{
                          width: isHex ? '36px' : 'auto',
                          height: isHex ? '36px' : 'auto',
                          padding: isHex ? '0' : '8px 16px',
                          backgroundColor: isHex ? c.gia_tri : '#f8fafc'
                        }}
                      >
                        {!isHex && <span className="text-sm font-medium text-slate-700">{c.ten}</span>}
                        {isHex && selectedVarColor?.id === c.id && (
                          <svg className="w-5 h-5 text-white mix-blend-difference drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {materials.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">Vật liệu</h4>
                <div className="flex flex-wrap gap-2">
                  {materials.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMaterial(m)}
                      className={`px-4 py-2 text-sm font-medium border-2 rounded-lg transition-colors ${selectedMaterial?.id === m.id ? 'border-[#1e3a8a] text-[#1e3a8a] bg-blue-50 shadow-sm' : 'border-gray-200 text-gray-500 hover:border-[#1e3a8a] hover:text-[#1e3a8a]'}`}
                    >
                      {m.ten} {m.gia_tri && `(${m.gia_tri})`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-50 p-6 rounded border border-gray-200 mb-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-4">
              Thông số kỹ thuật
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Kích thước D x R x C</span>
                <span className="font-bold text-slate-900">{selectedSize?.gia_tri || selectedSize?.ten || "Đang cập nhật"}</span>
              </li>
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Màu sắc</span>
                <span className="font-bold text-slate-900">{availableColorsForSize.length > 0 ? availableColorsForSize.map(c => c.ten).join(', ') : (colors.length > 0 ? colors.map(c => c.ten).join(', ') : "Đang cập nhật")}</span>
              </li>
              <li className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-gray-500 font-medium">Chất liệu</span>
                <span className="font-bold text-slate-900">{availableMaterialsForSize.length > 0 ? availableMaterialsForSize.map(m => m.ten).join(', ') : (materials.length > 0 ? materials.map(m => m.ten).join(', ') : "Đang cập nhật")}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto pt-6 border-t border-gray-200 sticky bottom-0 bg-white/90 backdrop-blur p-4 rounded-md shadow-sm border">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || displayStock <= 0 || (sizes.length > 0 && !activeVariant)}
              className="flex-1 bg-[#1e3a8a] hover:bg-blue-800 text-white font-bold text-base py-3.5 px-8 rounded transition-colors disabled:bg-gray-300 disabled:text-gray-500 flex items-center justify-center gap-2 group disabled:cursor-not-allowed"
            >
              {addingToCart ? (
                "Đang xử lý..."
              ) : displayStock <= 0 ? (
                "Hết hàng"
              ) : (
                <>
                  Thêm vào giỏ
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="mt-16">
        <h3 className="text-xl font-bold text-slate-900 mb-6 border-b border-gray-200 pb-4">
          Mô tả sản phẩm
        </h3>
        <div className="ql-editor p-0 text-slate-600 leading-relaxed"
          dangerouslySetInnerHTML={{ 
            __html: (product.mo_ta || "<p>Thiết kế hiện đại, chất liệu cao cấp mang lại vẻ đẹp vượt thời gian cho không gian sống của bạn.</p>")
                    .replace(/src="([^"]*?)\/uploads\//g, `src="${API_URL}/uploads/`) 
          }}
        />
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Sản phẩm cùng loại</h3>
          </div>
          <div className="flex overflow-x-auto gap-6 pb-6 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide snap-x">
            {relatedProducts.map(rp => (
              <Link key={rp.id} to={`/san-pham/${rp.id}`} className="snap-start flex-none w-64 group">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-50 mb-4 border border-gray-100">
                  <img src={rp.hinh_anh_url || "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"} alt={rp.ten} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {rp.phan_tram_giam_gia && (
                    <div className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
                      -{rp.phan_tram_giam_gia}%
                    </div>
                  )}
                </div>
                <h4 className="font-bold text-slate-900 mb-1 line-clamp-2 group-hover:text-blue-600 transition-colors">{rp.ten}</h4>
                <p className="text-blue-600 font-bold">{rp.gia_khuyen_mai ? rp.gia_khuyen_mai.toLocaleString("vi-VN") : rp.gia.toLocaleString("vi-VN")} đ</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
