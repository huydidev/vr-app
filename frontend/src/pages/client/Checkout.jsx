import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../../config";

export default function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);

  const [formData, setFormData] = useState({
    nguoi_nhan: "",
    so_dien_thoai: "",
    so_nha_ten_duong: "",
    phuong_xa: "",
    quan_huyen: "",
    tinh_thanh: "",
    phuong_thuc_thanh_toan: 1
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchCart = async () => {
      try {
        const res = await fetch(`${API_URL}/api/cart`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (!data.items || data.items.length === 0) {
            navigate("/cart"); // Quay về giỏ hàng nếu trống
          } else {
            setCart(data);
          }
        }
      } catch (err) {
        console.error("Lỗi tải giỏ hàng:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchAddresses = async () => {
      try {
        const res = await fetch(`${API_URL}/api/orders/my-addresses`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setAddresses(data);
        }
      } catch (err) {
        console.error("Lỗi tải sổ địa chỉ:", err);
      } finally {
        setLoadingAddresses(false);
      }
    };

    fetchCart();
    fetchAddresses();
  }, [token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const selectAddress = (addr) => {
    setFormData(prev => ({
      ...prev,
      nguoi_nhan: addr.nguoi_nhan,
      so_dien_thoai: addr.so_dien_thoai,
      so_nha_ten_duong: addr.so_nha_ten_duong,
      phuong_xa: addr.phuong_xa || "",
      quan_huyen: addr.quan_huyen || "",
      tinh_thanh: addr.tinh_thanh || ""
    }));
  };

  const [promoCode, setPromoCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountInfo, setDiscountInfo] = useState(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [promoMessage, setPromoMessage] = useState({ text: "", isError: false });

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setApplyingPromo(true);
    setPromoMessage({ text: "", isError: false });
    try {
      const res = await fetch(`${API_URL}/api/orders/apply-promo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ma_code: promoCode })
      });
      const data = await res.json();
      if (res.ok) {
        setDiscountAmount(data.giam_gia_tien || 0);
        setDiscountInfo(data);
        setPromoMessage({ text: data.ap_dung_cho_danh_muc ? `Áp dụng thành công! Giảm ${data.giam_gia}% cho danh mục ${data.ap_dung_cho_danh_muc}` : `Áp dụng thành công! Giảm ${data.giam_gia}%`, isError: false });
      } else {
        setDiscountAmount(0);
        setDiscountInfo(null);
        setPromoMessage({ text: data.message || "Mã không hợp lệ", isError: true });
      }
    } catch (err) {
      setPromoMessage({ text: "Lỗi kết nối", isError: true });
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setPlacingOrder(true);
    setError("");

    try {
      const payload = { ...formData };
      if (discountAmount > 0) {
        payload.ma_code = promoCode;
      }

      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        alert("Đặt hàng thành công!");
        navigate("/my-orders");
      } else {
        setError(data.message || "Lỗi đặt hàng");
      }
    } catch (err) {
      setError("Lỗi kết nối đến máy chủ");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600">Đang tải...</div>;
  if (!cart) return null;

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/cart" className="text-slate-500 hover:text-slate-800 transition-colors">
          ← Quay lại Giỏ hàng
        </Link>
        <h1 className="text-3xl font-bold text-slate-800">Thanh Toán</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Nhập thông tin */}
        <div className="lg:col-span-8 bg-white p-6 rounded shadow-sm border border-gray-200">
          
          {/* Sổ địa chỉ */}
          {!loadingAddresses && addresses.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Chọn địa chỉ đã lưu
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <div 
                    key={addr.id}
                    onClick={() => selectAddress(addr)}
                    className="p-3 border border-gray-200 rounded cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-colors group"
                  >
                    <p className="font-bold text-slate-800 group-hover:text-blue-700">{addr.nguoi_nhan} - {addr.so_dien_thoai}</p>
                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                      {addr.so_nha_ten_duong}, {[addr.phuong_xa, addr.quan_huyen, addr.tinh_thanh].filter(Boolean).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h2 className="text-xl font-bold text-slate-800 mb-6">Thông tin Giao hàng</h2>
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Người nhận *</label>
                <input
                  type="text"
                  name="nguoi_nhan"
                  required
                  value={formData.nguoi_nhan}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  name="so_dien_thoai"
                  required
                  value={formData.so_dien_thoai}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0912345678"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Số nhà, Tên đường *</label>
              <input
                type="text"
                name="so_nha_ten_duong"
                required
                value={formData.so_nha_ten_duong}
                onChange={handleChange}
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Số 123 Đường ABC"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phường/Xã</label>
                <input
                  type="text"
                  name="phuong_xa"
                  value={formData.phuong_xa}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quận/Huyện</label>
                <input
                  type="text"
                  name="quan_huyen"
                  value={formData.quan_huyen}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tỉnh/Thành</label>
                <input
                  type="text"
                  name="tinh_thanh"
                  value={formData.tinh_thanh}
                  onChange={handleChange}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <h2 className="text-xl font-bold text-slate-800 mt-8 mb-4">Phương thức thanh toán</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-4 border border-gray-200 rounded cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="radio" 
                  name="phuong_thuc_thanh_toan" 
                  value={1} 
                  checked={formData.phuong_thuc_thanh_toan == 1}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600" 
                />
                <span className="font-medium text-slate-700">Thanh toán khi nhận hàng (COD)</span>
              </label>
              
              <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors opacity-60">
                <input type="radio" disabled className="w-5 h-5" />
                <span className="font-medium text-slate-700">Chuyển khoản (Đang bảo trì)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded transition-colors shadow-sm disabled:bg-slate-400 disabled:shadow-none"
            >
              {placingOrder ? "Đang xử lý..." : "Xác nhận Đặt hàng"}
            </button>
          </form>
        </div>

        {/* Tóm tắt Đơn hàng */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gray-50 p-6 rounded border border-gray-200 sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Tóm tắt đơn hàng</h3>
            
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <img 
                    src={item.hinh_anh_url} 
                    alt={item.ten} 
                    className="w-16 h-16 object-cover rounded bg-white border border-gray-200 mix-blend-multiply"
                  />
                  <div>
                    <h4 className="font-medium text-slate-800 line-clamp-2 text-sm">{item.ten}</h4>
                    <p className="text-gray-500 text-sm mt-1">SL: {item.so_luong}</p>
                    <p className="font-bold text-slate-900 text-sm">{item.gia.toLocaleString('vi-VN')} ₫</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div className="flex flex-col gap-2 mb-4">
                <label className="text-sm font-semibold text-slate-700">Mã khuyến mãi</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Nhập mã..."
                    className="flex-1 p-2 bg-white border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={applyingPromo || !promoCode}
                    className="px-4 py-2 bg-slate-900 text-white font-semibold rounded hover:bg-slate-800 disabled:bg-gray-400 transition-colors"
                  >
                    {applyingPromo ? "..." : "Áp dụng"}
                  </button>
                </div>
                {promoMessage.text && (
                  <p className={`text-sm mt-1 font-medium ${promoMessage.isError ? "text-red-500" : "text-emerald-600"}`}>
                    {promoMessage.text}
                  </p>
                )}
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span>{cart.tong_tien.toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span>Miễn phí</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Khuyến mãi {discountInfo && discountInfo.giam_gia ? `(${discountInfo.giam_gia}%)` : ''}</span>
                  <span>- {discountAmount.toLocaleString('vi-VN')} ₫</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-slate-900 pt-3 border-t border-gray-200 mt-2">
                <span>Tổng cộng</span>
                <span className="text-red-600">
                  {(cart.tong_tien - discountAmount).toLocaleString('vi-VN')} ₫
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
