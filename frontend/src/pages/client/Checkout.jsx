import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../../config";
import { VIETNAM_PROVINCES } from "@/data/VietnamProvinces";

export default function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState("");

  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressModalCheckout, setShowAddressModalCheckout] = useState(false);

  // Vouchers state
  const [vouchers, setVouchers] = useState([]);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [selectedVoucherModal, setSelectedVoucherModal] = useState(null);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    nguoi_nhan: '', so_dien_thoai: '', tinh_thanh: '',
    quan_huyen: '', phuong_xa: '', so_nha_ten_duong: '', la_mac_dinh: false
  });
  const selectedProvObj = VIETNAM_PROVINCES.find(p => p.name === newAddress.tinh_thanh);
  const availableDistricts = selectedProvObj ? selectedProvObj.districts : [];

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

  // Lấy selectedItems từ localStorage
  const [selectedItems, setSelectedItems] = useState([]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const storedItems = localStorage.getItem('checkoutItems');
    if (storedItems) {
      try {
        const parsed = JSON.parse(storedItems);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedItems(parsed);
        } else {
          navigate("/cart");
        }
      } catch (e) {
        navigate("/cart");
      }
    } else {
      navigate("/cart");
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
            navigate("/cart");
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
          if (data.length > 0) {
            selectAddress(data[0]);
          }
        }
      } catch (err) {
        console.error("Lỗi tải sổ địa chỉ:", err);
      } finally {
        setLoadingAddresses(false);
      }
    };

    const fetchVouchers = async () => {
      try {
        const res = await fetch(`${API_URL}/api/promotions/for-user`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setVouchers(data);
        }
      } catch (err) {
        console.error("Lỗi tải voucher:", err);
      }
    };

    fetchCart();
    fetchAddresses();
    fetchVouchers();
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
    setShowAddressModalCheckout(false);
  };

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/addresses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newAddress)
      });
      if (res.ok) {
        setShowAddAddressForm(false);
        setNewAddress({ nguoi_nhan: '', so_dien_thoai: '', tinh_thanh: '', quan_huyen: '', phuong_xa: '', so_nha_ten_duong: '', la_mac_dinh: false });

        const resAddresses = await fetch(`${API_URL}/api/orders/my-addresses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (resAddresses.ok) {
          const data = await resAddresses.json();
          setAddresses(data);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [promoCode, setPromoCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountInfo, setDiscountInfo] = useState(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [promoMessage, setPromoMessage] = useState({ text: "", isError: false });

  // Tính toán tiền
  const checkoutItems = cart?.items?.filter(item =>
    selectedItems.some(id => String(id) === String(item.cart_item_id) || String(id) === String(item.id))
  ) || [];
  const itemsTotal = checkoutItems.reduce((sum, item) => sum + (item.gia * item.so_luong), 0);
  const shippingFee = 0; // Miễn phí vận chuyển toàn quốc

  // Tính lại giảm giá nếu itemsTotal thay đổi
  useEffect(() => {
    if (discountInfo) {
      let newDiscount = 0;
      if (discountInfo.ap_dung_cho_danh_muc) {
        const validItems = checkoutItems.filter(i => i.danh_muc === discountInfo.ap_dung_cho_danh_muc);
        const catTotal = validItems.reduce((sum, item) => sum + (item.gia * item.so_luong), 0);
        newDiscount = catTotal * discountInfo.giam_gia / 100;
      } else {
        newDiscount = itemsTotal * discountInfo.giam_gia / 100;
      }
      if (discountInfo.giam_toi_da && newDiscount > discountInfo.giam_toi_da) {
        newDiscount = discountInfo.giam_toi_da;
      }
      setDiscountAmount(newDiscount);
    }
  }, [itemsTotal, discountInfo]);

  const finalAmount = itemsTotal + shippingFee - discountAmount;

  const applySelectedVoucher = async () => {
    if (!selectedVoucherModal) {
      setPromoCode("");
      setDiscountAmount(0);
      setDiscountInfo(null);
      setPromoMessage({ text: "", isError: false });
      setShowVoucherModal(false);
      return;
    }

    const voucher = selectedVoucherModal;
    setPromoCode(voucher.ma_code);
    setShowVoucherModal(false);

    // Validate voucher with backend
    setApplyingPromo(true);
    setPromoMessage({ text: "", isError: false });
    try {
      const res = await fetch(`${API_URL}/api/orders/apply-promo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ma_code: voucher.ma_code, selected_items: selectedItems })
      });
      const data = await res.json();
      if (res.ok) {
        setDiscountAmount(data.giam_gia_tien || 0);
        setDiscountInfo(data);
        setPromoMessage({ text: data.ap_dung_cho_danh_muc ? `Đã áp dụng mã ${voucher.ma_code} (Giảm ${data.giam_gia}% cho ${data.ap_dung_cho_danh_muc})` : `Đã áp dụng mã ${voucher.ma_code} (Giảm ${data.giam_gia}%)`, isError: false });
      } else {
        setDiscountAmount(0);
        setDiscountInfo(null);
        setPromoCode("");
        setPromoMessage({ text: data.message || "Mã không hợp lệ hoặc chưa đạt điều kiện", isError: true });
      }
    } catch (err) {
      setPromoMessage({ text: "Lỗi kết nối", isError: true });
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleCheckout = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!formData.nguoi_nhan || !formData.so_dien_thoai || !formData.so_nha_ten_duong) {
      setError("Vui lòng chọn hoặc nhập Địa chỉ nhận hàng trước khi thanh toán.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setPlacingOrder(true);
    setError("");

    try {
      const payload = {
        ...formData,
        selected_items: selectedItems
      };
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
        // Xóa checkoutItems khỏi local storage
        localStorage.removeItem('checkoutItems');

        if (formData.phuong_thuc_thanh_toan == 2) {
          // Hiện mã QR để thanh toán thay vì chuyển trang ngay
          setCreatedOrderId(data.orderId);
          setShowPaymentModal(true);
        } else {
          setShowSuccessModal(true);
        }
      } else {
        setError(data.message || "Lỗi đặt hàng");
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setError("Lỗi kết nối đến máy chủ");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600">Đang tải...</div>;
  if (!cart) return null;

  return (
    <div className="bg-slate-100 min-h-screen pb-40 pt-4">
      <div className="max-w-6xl mx-auto px-4 space-y-4">
        <div className="flex items-center gap-4 mb-2">
          <Link to="/cart" className="text-slate-500 hover:text-slate-800 transition-colors">
            ← Quay lại Giỏ hàng
          </Link>
          <div className="h-4 w-[1px] bg-slate-300"></div>
          <h1 className="text-xl font-medium text-slate-700 uppercase tracking-wide">Thanh Toán</h1>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-sm border border-red-100 shadow-sm">
            {error}
          </div>
        )}

        {/* Địa chỉ Nhận Hàng */}
        <div className="bg-white shadow-sm rounded-sm overflow-hidden border border-slate-200">
          <div className="h-1 w-full bg-[repeating-linear-gradient(45deg,#ff6c6c,#ff6c6c_33px,transparent_0,transparent_41px,#1989fa_0,#1989fa_74px,transparent_0,transparent_82px)]"></div>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <svg viewBox="0 0 16 16" className="w-5 h-5 fill-current text-blue-600"><path d="M8 0C5.2 0 3 2.2 3 5c0 3.5 5 11 5 11s5-7.5 5-11c0-2.8-2.2-5-5-5zm0 7.5c-1.4 0-2.5-1.1-2.5-2.5S6.6 2.5 8 2.5 10.5 3.6 10.5 5 9.4 7.5 8 7.5z"></path></svg>
              <h2 className="text-lg font-bold text-slate-800">Địa Chỉ Nhận Hàng</h2>
            </div>

            <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
              {formData.nguoi_nhan ? (
                <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-4 items-start md:items-center">
                  <span className="font-bold text-slate-800 text-base whitespace-nowrap">{formData.nguoi_nhan} (+84) {formData.so_dien_thoai.replace(/^0/, '')}</span>
                  <span className="text-slate-600 text-base">{formData.so_nha_ten_duong}, {[formData.phuong_xa, formData.quan_huyen, formData.tinh_thanh].filter(Boolean).join(', ')}</span>
                  <span className="border border-blue-600 text-blue-600 text-xs px-2 py-0.5 rounded-sm font-medium whitespace-nowrap">Mặc định</span>
                </div>
              ) : (
                <div className="flex-1 text-slate-500 italic">Vui lòng chọn địa chỉ giao hàng</div>
              )}

              <button
                onClick={() => setShowAddressModalCheckout(true)}
                className="text-blue-600 font-medium hover:underline whitespace-nowrap"
              >
                Thay đổi
              </button>
            </div>
          </div>
        </div>

        {/* Sản phẩm */}
        <div className="bg-white shadow-sm rounded-sm border border-slate-200">
          <div className="p-6">
            <div className="hidden md:flex text-slate-500 font-medium mb-4">
              <div className="flex-1 text-lg text-slate-800 font-bold">Sản phẩm Đặt Hàng</div>
              <div className="w-32 text-center text-sm">Đơn giá</div>
              <div className="w-32 text-center text-sm">Số lượng</div>
              <div className="w-32 text-right text-sm">Thành tiền</div>
            </div>
            <div className="md:hidden text-lg text-slate-800 font-bold mb-4">Sản phẩm Đặt Hàng</div>

            <div className="space-y-4">
              {checkoutItems.map(item => (
                <div key={item.id} className="flex flex-col md:flex-row md:items-center gap-4 py-4 border-t border-slate-100">
                  <div className="flex-1 flex gap-4">
                    <img src={item.hinh_anh_url} alt={item.ten} className="w-16 h-16 object-cover border border-slate-200 bg-gray-50" />
                    <div>
                      <h4 className="text-slate-800 line-clamp-2 leading-snug font-medium">{item.ten}</h4>
                      <p className="text-slate-500 text-sm mt-1">{item.danh_muc}</p>
                      {item.phan_loai && (
                        <p className="text-slate-500 text-sm mt-0.5">{item.phan_loai}</p>
                      )}
                    </div>
                  </div>

                  {item.gia_goc ? (
                    <div className="w-32 text-center hidden md:flex flex-col items-center justify-center">
                      <span className="text-slate-400 line-through text-xs font-medium">{item.gia_goc.toLocaleString('vi-VN')} ₫</span>
                      <span className="font-medium text-slate-800">{item.gia.toLocaleString('vi-VN')} ₫</span>
                    </div>
                  ) : (
                    <div className="w-32 text-center font-medium text-slate-600 hidden md:block">
                      {item.gia.toLocaleString('vi-VN')} ₫
                    </div>
                  )}
                  <div className="w-32 text-center text-slate-600 hidden md:block">{item.so_luong}</div>
                  <div className="w-32 text-right font-medium text-slate-800 hidden md:block">{(item.gia * item.so_luong).toLocaleString('vi-VN')} ₫</div>

                  <div className="md:hidden flex justify-between items-center text-sm mt-2">
                    <span className="text-slate-500">Số lượng: <span className="text-slate-800 font-medium">{item.so_luong}</span></span>
                    <span className="font-medium text-blue-600">{(item.gia * item.so_luong).toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border-t border-slate-100 p-6 flex justify-between md:justify-end items-center gap-4">
            <span className="text-slate-500 text-sm">Tổng số tiền ({checkoutItems.length} sản phẩm):</span>
            <span className="text-slate-800 font-medium text-xl">{itemsTotal.toLocaleString('vi-VN')} ₫</span>
          </div>
        </div>

        {/* Mã Khuyến mãi & Shipping */}
        <div className="bg-white shadow-sm rounded-sm border border-slate-200">
          <div className="p-6 flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current text-blue-600"><path d="M21 5H3a1 1 0 00-1 1v4a1 1 0 001 1v1a1 1 0 001 1v4a1 1 0 001 1h16a1 1 0 001-1v-4a1 1 0 001-1v-1a1 1 0 00-1-1V6a1 1 0 00-1-1zm-1 9v2H4v-2h16zm0-4v1H4V6h16v4z"></path></svg>
              <span className="text-slate-800 font-medium">Shop Voucher</span>
            </div>

            <div className="flex gap-2 w-full md:w-auto items-center justify-end">
              {promoCode ? (
                <div className="flex items-center gap-3">
                  <span className="font-medium text-emerald-600 border border-emerald-200 bg-emerald-50 px-3 py-1.5 rounded-sm text-sm">{promoCode}</span>
                  <button onClick={() => { setPromoCode(""); setDiscountAmount(0); setDiscountInfo(null); setPromoMessage({ text: "", isError: false }); }} className="text-slate-400 hover:text-red-500 text-sm">Xóa</button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const currentVoucher = vouchers.find(v => v.ma_code === promoCode);
                    setSelectedVoucherModal(currentVoucher || null);
                    setShowVoucherModal(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors whitespace-nowrap"
                >
                  Chọn Voucher
                </button>
              )}
            </div>
          </div>

          {promoMessage.text && (
            <div className={`px-6 py-3 text-sm font-medium border-b border-slate-100 bg-slate-50 ${promoMessage.isError ? "text-red-500" : "text-emerald-600"}`}>
              {promoMessage.text}
            </div>
          )}

          <div className="p-6 flex flex-col md:flex-row gap-6">
            <div className="flex-1 flex items-center gap-4 border-b md:border-b-0 md:border-r border-slate-100 pb-6 md:pb-0 md:pr-6">
              <span className="text-slate-800 whitespace-nowrap">Lời nhắn:</span>
              <input type="text" placeholder="Lưu ý cho Người bán..." className="flex-1 p-2 bg-slate-50 border border-slate-300 rounded-sm focus:outline-none text-sm focus:border-slate-400" />
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex justify-between items-center text-sm mb-1">
                <span className="text-slate-600">Đơn vị vận chuyển:</span>
                <span className="font-bold text-slate-800">Giao Hàng Nhanh</span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-500">
                <span>Phí vận chuyển toàn quốc</span>
                <span className="font-bold text-emerald-600 text-sm">Miễn phí (0 ₫)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Phương thức thanh toán */}
        <div className="bg-white shadow-sm rounded-sm border border-slate-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6 mb-6">
            <h3 className="text-lg font-medium text-slate-800 whitespace-nowrap">Phương thức thanh toán</h3>
            <div className="flex flex-wrap gap-3 w-full">
              <button
                onClick={() => setFormData(prev => ({ ...prev, phuong_thuc_thanh_toan: 1 }))}
                className={`relative px-4 py-2.5 border rounded-sm font-medium transition-colors text-sm flex-1 md:flex-none ${formData.phuong_thuc_thanh_toan == 1 ? 'border-blue-600 text-blue-600 bg-white' : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-white'}`}
              >
                Thanh toán khi nhận hàng
                {formData.phuong_thuc_thanh_toan == 1 && <span className="absolute bottom-0 right-0 border-[10px] border-transparent border-b-blue-600 border-r-blue-600">
                  <svg className="absolute -bottom-2 -right-2 w-3 h-3 text-white" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z" /></svg>
                </span>}
              </button>
              <button
                onClick={() => setFormData(prev => ({ ...prev, phuong_thuc_thanh_toan: 2 }))}
                className={`relative px-4 py-2.5 border rounded-sm font-medium transition-colors text-sm flex-1 md:flex-none ${formData.phuong_thuc_thanh_toan == 2 ? 'border-blue-600 text-blue-600 bg-white' : 'border-slate-300 text-slate-700 hover:border-slate-400 bg-white'}`}
              >
                Chuyển khoản (MBBank)
                {formData.phuong_thuc_thanh_toan == 2 && <span className="absolute bottom-0 right-0 border-[10px] border-transparent border-b-blue-600 border-r-blue-600">
                  <svg className="absolute -bottom-2 -right-2 w-3 h-3 text-white" viewBox="0 0 16 16" fill="currentColor"><path d="M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z" /></svg>
                </span>}
              </button>
            </div>
          </div>

          <div className="bg-slate-50/50 border-t border-slate-100 -mx-6 -mb-6 p-6 pb-24 md:pb-6 flex flex-col items-end">
            <div className="w-full md:w-1/3 space-y-3 text-sm">
              <div className="flex justify-between items-center text-slate-600">
                <span>Tổng tiền hàng</span>
                <span>{itemsTotal.toLocaleString('vi-VN')} ₫</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-bold text-emerald-600">Miễn phí</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-slate-600">
                  <span>Khuyến mãi {discountInfo && discountInfo.giam_gia ? `(${discountInfo.giam_gia}%)` : ''}</span>
                  <span>- {discountAmount.toLocaleString('vi-VN')} ₫</span>
                </div>
              )}
              <div className="flex justify-between items-end pt-4 mt-2 border-t border-slate-200">
                <span className="text-slate-700 font-medium">Tổng thanh toán:</span>
                <span className="text-3xl font-medium text-blue-600">{finalAmount.toLocaleString('vi-VN')} ₫</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Order Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-[0_-4px_10px_rgba(0,0,0,0.05)] border-t border-slate-200 z-40">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-end md:items-center h-auto md:h-24">
          <div className="p-4 md:p-6 w-full md:w-auto flex flex-col md:flex-row md:items-center gap-4 bg-white border-t border-slate-100 md:border-none">
            <div className="hidden md:flex flex-col items-end mr-6 text-sm text-slate-600">
              Nhấn "Đặt hàng" đồng nghĩa với việc bạn đồng ý tuân theo <span onClick={() => setShowTermsModal(true)} className="text-[#1e3a8a] font-bold cursor-pointer hover:underline">Điều khoản VR App</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={placingOrder}
              className="w-full md:w-64 bg-[#1e3a8a] hover:bg-[#172e6e] text-white font-medium py-3 rounded-sm transition-colors disabled:bg-slate-400 text-lg shadow-sm"
            >
              {placingOrder ? "Đang xử lý..." : "Đặt Hàng"}
            </button>
          </div>
        </div>
      </div>

      {/* Modal Chọn Voucher */}
      {showVoucherModal && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-md overflow-hidden relative animate-fade-in flex flex-col max-h-[80vh]">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white shrink-0">
              <h3 className="text-lg font-medium text-slate-800">Chọn Shop Voucher</h3>
              <button onClick={() => setShowVoucherModal(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 custom-scrollbar flex-1 bg-slate-50">
              {vouchers.length === 0 ? (
                <div className="text-center text-slate-500 py-8 text-sm">Hiện chưa có mã giảm giá nào.</div>
              ) : (
                <>
                  {(() => {
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    
                    const evaluatedVouchers = vouchers.map(v => {
                      const isStarted = !v.ngay_bat_dau || new Date(v.ngay_bat_dau) <= today;
                      const isNotExpired = !v.ngay_het_han || new Date(v.ngay_het_han) >= today;
                      const hasQuantity = v.so_luong === 0 || v.so_luong >= 1;
                      const isNotUsed = !v.is_used;
                      
                      const validItems = checkoutItems.filter(item => 
                        (!v.ap_dung_cho_danh_muc || item.danh_muc === v.ap_dung_cho_danh_muc) &&
                        (!v.dieu_kien_san_pham || item.gia >= v.dieu_kien_san_pham)
                      );
                      
                      const hasValidItems = validItems.length > 0;
                      const meetsMinOrder = !v.dieu_kien_don_hang || itemsTotal >= v.dieu_kien_don_hang;
                      
                      let invalidReason = "";
                      if (!isNotUsed) invalidReason = "Bạn đã sử dụng mã này";
                      else if (!isStarted) invalidReason = "Chưa đến ngày áp dụng";
                      else if (!isNotExpired) invalidReason = "Đã hết hạn";
                      else if (!hasQuantity) invalidReason = "Đã hết lượt sử dụng";
                      else if (!hasValidItems) {
                        if (v.ap_dung_cho_danh_muc) invalidReason = `Chỉ áp dụng cho: ${v.ap_dung_cho_danh_muc}`;
                        else if (v.dieu_kien_san_pham) invalidReason = `SP phải từ ${v.dieu_kien_san_pham.toLocaleString('vi-VN')}đ`;
                        else invalidReason = "Không có sản phẩm phù hợp";
                      }
                      else if (!meetsMinOrder) invalidReason = `Đơn tối thiểu ${v.dieu_kien_don_hang.toLocaleString('vi-VN')}đ`;

                      const isValid = isNotUsed && isStarted && isNotExpired && hasQuantity && hasValidItems && meetsMinOrder;
                      
                      return { ...v, isValid, invalidReason };
                    });

                    const validVouchers = evaluatedVouchers.filter(v => v.isValid);
                    const invalidVouchers = evaluatedVouchers.filter(v => !v.isValid);

                    return (
                      <div className="space-y-4">
                        {validVouchers.length > 0 && (
                          <div>
                            <h4 className="text-sm font-bold text-slate-700 mb-2">Voucher có thể dùng</h4>
                            <div className="space-y-3">
                              {validVouchers.map(v => {
                                const isSelected = selectedVoucherModal && selectedVoucherModal.id === v.id;
                                return (
                                  <div key={v.id} className={`flex border rounded-sm overflow-hidden bg-white shadow-sm cursor-pointer ${isSelected ? 'border-red-500' : 'border-slate-200'}`} onClick={() => setSelectedVoucherModal(v)}>
                                    <div className="w-24 bg-gradient-to-br from-red-500 to-orange-500 flex flex-col justify-center items-center text-white p-2 border-r border-dashed border-slate-200 shrink-0">
                                      <span className="font-bold text-xl">{v.giam_gia}%</span>
                                      <span className="text-xs font-medium mt-1">Giảm</span>
                                    </div>
                                    <div className="flex-1 p-3 flex flex-col justify-center relative">
                                      <span className="font-bold text-slate-800 text-sm">{v.ma_code}</span>
                                      {v.dieu_kien_don_hang > 0 && <span className="text-slate-500 text-xs mt-1">Đơn tối thiểu {v.dieu_kien_don_hang.toLocaleString('vi-VN')}đ</span>}
                                      {v.ap_dung_cho_danh_muc && <span className="text-blue-600 font-medium text-xs mt-0.5">Áp dụng: {v.ap_dung_cho_danh_muc}</span>}
                                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${isSelected ? 'border-red-500 bg-red-500' : 'border-slate-300'}`}>
                                          {isSelected && <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        
                        {invalidVouchers.length > 0 && (
                          <div>
                            <h4 className="text-sm font-bold text-slate-500 mb-2 mt-4">Voucher chưa đủ điều kiện</h4>
                            <div className="space-y-3 opacity-60 grayscale-[30%]">
                              {invalidVouchers.map(v => (
                                <div key={v.id} className="flex border rounded-sm overflow-hidden bg-slate-100 shadow-sm border-slate-200">
                                  <div className="w-24 bg-slate-400 flex flex-col justify-center items-center text-white p-2 border-r border-dashed border-slate-300 shrink-0">
                                    <span className="font-bold text-xl">{v.giam_gia}%</span>
                                    <span className="text-xs font-medium mt-1">Giảm</span>
                                  </div>
                                  <div className="flex-1 p-3 flex flex-col justify-center relative">
                                    <span className="font-bold text-slate-600 text-sm">{v.ma_code}</span>
                                    <span className="text-red-500 text-xs mt-1 font-medium">{v.invalidReason}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button onClick={() => setShowVoucherModal(false)} className="px-6 py-2 border border-slate-300 rounded-sm text-slate-600 hover:bg-slate-50 text-sm font-medium">TRỞ LẠI</button>
              <button onClick={applySelectedVoucher} className="px-6 py-2 bg-[#1e3a8a] rounded-sm text-white hover:bg-[#172e6e] text-sm font-medium">ĐỒNG Ý</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Đổi Địa Chỉ */}
      {showAddressModalCheckout && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-lg overflow-hidden relative animate-fade-in">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white">
              <h3 className="text-lg font-medium text-slate-800">Địa Chỉ Của Tôi</h3>
              <button onClick={() => setShowAddressModalCheckout(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4 custom-scrollbar">
              {addresses.map(addr => (
                <div key={addr.id} className="flex items-start gap-4 p-4 border border-slate-200 rounded-sm hover:bg-slate-50/50 cursor-pointer group transition-colors" onClick={() => selectAddress(addr)}>
                  <input type="radio" readOnly checked={formData.nguoi_nhan === addr.nguoi_nhan && formData.so_dien_thoai === addr.so_dien_thoai && formData.so_nha_ten_duong === addr.so_nha_ten_duong} className="mt-1.5 w-4 h-4 text-blue-600 cursor-pointer accent-blue-600" />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-slate-800">{addr.nguoi_nhan}</span>
                      <span className="text-slate-400 text-sm">|</span>
                      <span className="text-slate-600 text-sm">(+84) {addr.so_dien_thoai.replace(/^0/, '')}</span>
                    </div>
                    <p className="text-sm text-slate-600">{addr.so_nha_ten_duong}</p>
                    <p className="text-sm text-slate-600">{[addr.phuong_xa, addr.quan_huyen, addr.tinh_thanh].filter(Boolean).join(', ')}</p>
                    {addr.la_mac_dinh === 1 && <span className="inline-block mt-2 border border-blue-600 text-blue-600 text-xs px-2 py-0.5 rounded-sm font-medium">Mặc định</span>}
                  </div>
                  <button className="text-blue-600 text-sm font-medium hidden group-hover:block hover:underline whitespace-nowrap">Chọn</button>
                </div>
              ))}
              {addresses.length === 0 && (
                <div className="text-center text-slate-500 py-8">
                  Bạn chưa có địa chỉ nào. Hãy thêm ở trang cá nhân.
                </div>
              )}
              <div className="pt-4 mt-2 border-t border-slate-100">
                <button
                  onClick={() => setShowAddAddressForm(true)}
                  className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Thêm Địa Chỉ Mới
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm Địa Chỉ Nhỏ */}
      {showAddAddressForm && (
        <div className="fixed inset-0 bg-black/60 z-[10000] flex items-center justify-center p-4">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-md overflow-hidden relative animate-fade-in">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white">
              <h3 className="text-lg font-medium text-slate-800">Thêm Địa Chỉ Mới</h3>
              <button onClick={() => setShowAddAddressForm(false)} className="text-slate-400 hover:text-slate-600 text-xl font-bold">✕</button>
            </div>
            <form onSubmit={handleSaveNewAddress} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input type="text" required value={newAddress.nguoi_nhan} onChange={e => setNewAddress({ ...newAddress, nguoi_nhan: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Họ và tên" />
                <input type="tel" required value={newAddress.so_dien_thoai} onChange={e => setNewAddress({ ...newAddress, so_dien_thoai: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Số điện thoại" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <input type="text" required value={newAddress.tinh_thanh} onChange={e => setNewAddress({ ...newAddress, tinh_thanh: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Tỉnh/Thành phố" />
                <input type="text" required value={newAddress.quan_huyen} onChange={e => setNewAddress({ ...newAddress, quan_huyen: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Quận/Huyện" />
                <input type="text" required value={newAddress.phuong_xa} onChange={e => setNewAddress({ ...newAddress, phuong_xa: e.target.value })} className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Phường/Xã" />
              </div>
              <textarea required value={newAddress.so_nha_ten_duong} onChange={e => setNewAddress({ ...newAddress, so_nha_ten_duong: e.target.value })} rows="2" className="w-full p-2.5 border border-slate-300 rounded-sm text-sm focus:border-slate-500 outline-none" placeholder="Địa chỉ cụ thể (Số nhà, đường...)"></textarea>
              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="la_mac_dinh_checkout" checked={newAddress.la_mac_dinh} onChange={e => setNewAddress({ ...newAddress, la_mac_dinh: e.target.checked })} className="w-4 h-4 text-blue-600 rounded-sm border-slate-300 focus:ring-red-500 accent-blue-600" />
                <label htmlFor="la_mac_dinh_checkout" className="text-sm text-slate-700 font-medium cursor-pointer">Đặt làm địa chỉ mặc định</label>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddAddressForm(false)} className="px-6 py-2 rounded-sm text-slate-600 font-medium hover:bg-slate-50 border border-slate-300 transition-colors">TRỞ LẠI</button>
                <button type="submit" className="px-6 py-2 rounded-sm bg-[#1e3a8a] text-white font-medium hover:bg-[#172e6e] transition-colors shadow-sm">HOÀN THÀNH</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal (VietQR) */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-[95vw] md:w-[70vw] lg:w-[60vw] max-w-5xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 md:p-6 text-center border-b border-slate-100 shrink-0">
              <h3 className="text-xl font-medium text-slate-800">Thanh toán Đơn hàng</h3>
              <p className="text-sm text-slate-500 mt-1">Quét mã QR qua ứng dụng ngân hàng của bạn</p>
            </div>

            <div className="p-4 md:p-8 flex-1 overflow-y-auto bg-slate-50/50 flex flex-col md:flex-row gap-8 items-center md:items-stretch justify-center">
              
              {/* Cột trái: QR Code */}
              <div className="w-full md:w-1/2 flex flex-col items-center justify-center">
                <div className="relative p-1.5 rounded-3xl bg-gradient-to-tr from-[#1e3a8a] via-blue-500 to-sky-300 shadow-xl w-64 h-64 md:w-80 md:h-80 lg:w-[340px] lg:h-[340px] shrink-0 transition-all duration-300 hover:scale-[1.02]">
                  <div className="w-full h-full bg-white rounded-[1.25rem] p-3 flex items-center justify-center relative overflow-hidden">
                    <img
                      src={`https://img.vietqr.io/image/MB-0366862293-compact2.png?amount=${finalAmount}&addInfo=${createdOrderId}&accountName=CONG%20TY%20CP%20TAP%20DOAN%20KHAT%20HUY`}
                      alt="VietQR"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
                <p className="text-sm text-slate-500 mt-4 text-center font-medium">Sử dụng App ngân hàng để quét mã</p>
              </div>

              {/* Cột phải: Thông tin */}
              <div className="w-full md:w-1/2 flex flex-col justify-center space-y-6">
                <div className="text-center md:text-left bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
                  <p className="text-sm text-slate-500 mb-2 font-medium">Số tiền cần thanh toán</p>
                  <p className="text-4xl font-extrabold text-[#1e3a8a]">{finalAmount.toLocaleString('vi-VN')} <span className="text-2xl text-[#1e3a8a] font-bold">₫</span></p>
                </div>

                <div className="text-left w-full space-y-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-sm">
                  <div className="flex justify-between items-center pb-3 border-b border-slate-50">
                    <span className="text-slate-500">Ngân hàng:</span>
                    <span className="font-bold text-slate-800 text-base">MBBank</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-slate-50">
                    <span className="text-slate-500">Số tài khoản:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1e3a8a] text-lg tracking-wider">0366862293</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-start pb-3 border-b border-slate-50">
                    <span className="text-slate-500 w-1/3 pt-1">Chủ tài khoản:</span>
                    <span className="font-bold text-slate-800 text-right uppercase w-2/3 leading-relaxed">CÔNG TY CỔ PHẦN TẬP ĐOÀN KHẮT HUY<br/><span className="text-xs text-slate-500 font-medium">(KHAT HUY GROUP)</span></span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-slate-500">Nội dung chuyển khoản:</span>
                    <span className="font-extrabold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 tracking-wider shadow-inner text-base">{createdOrderId}</span>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => navigate("/profile", { state: { tab: 'orders' } })}
                className="w-full md:w-auto px-8 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Hoàn tất & Về danh sách Đơn hàng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Điều Khoản VR App */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden relative animate-fade-in flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-[#1e3a8a] text-white shrink-0">
              <h3 className="text-lg font-bold">Điều khoản & Quy định đặt hàng tại VR-Store</h3>
              <button onClick={() => setShowTermsModal(false)} className="text-blue-200 hover:text-white text-xl font-bold">✕</button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-700 leading-relaxed custom-scrollbar flex-1">
              <div>
                <h4 className="font-bold text-base text-[#1e3a8a] mb-2">1. Quy định về Đặt hàng & Xác nhận đơn</h4>
                <p>Khách hàng khi nhấn "Đặt Hàng" cam kết các thông tin liên hệ, địa chỉ giao hàng và số điện thoại là hoàn toàn chính xác. Hệ thống sẽ tiếp nhận và thông báo xác nhận đơn trong vòng 24 giờ kể từ khi phát sinh giao dịch.</p>
              </div>
              <div>
                <h4 className="font-bold text-base text-[#1e3a8a] mb-2">2. Chính sách Kiểm hàng & Giao nhận</h4>
                <p>VR-Store hỗ trợ kiểm tra ngoại quan sản phẩm đồng kiểm cùng shipper trước khi nhận. Không hỗ trợ bóc seal hoặc sử dụng thử đối với các sản phẩm công nghệ AR/VR kính nguyên seal chuyên dụng.</p>
              </div>
              <div>
                <h4 className="font-bold text-base text-[#1e3a8a] mb-2">3. Chính sách Đổi trả & Bảo hành</h4>
                <p>Sản phẩm nội thất và thiết bị được bảo hành chính hãng từ 12 - 36 tháng tùy mã sản phẩm. Đổi mới 1 đổi 1 trong vòng 07 ngày đầu tiên nếu phát hiện lỗi kỹ thuật từ nhà sản xuất.</p>
              </div>
              <div>
                <h4 className="font-bold text-base text-[#1e3a8a] mb-2">4. Bảo mật Thanh toán & Thông tin cá nhân</h4>
                <p>Mọi giao dịch thanh toán chuyển khoản qua mã VietQR và dữ liệu đơn hàng được mã hóa bảo mật chuẩn SSL/TLS, tuân thủ nghiêm ngặt chính sách quyền riêng tư khách hàng của VR-Store.</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
              <button
                onClick={() => setShowTermsModal(false)}
                className="px-6 py-2 bg-[#1e3a8a] hover:bg-[#172e6e] text-white rounded-lg font-bold text-sm transition-colors shadow-sm"
              >
                Đã hiểu & Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center relative animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-500 animate-[bounce_1s_ease-in-out_infinite]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">Đặt hàng thành công!</h3>
            <p className="text-slate-500 mb-8 leading-relaxed">Cảm ơn bạn đã mua sắm tại cửa hàng của chúng tôi. Đơn hàng của bạn đang được xử lý.</p>
            <button
              onClick={() => {
                setShowSuccessModal(false);
                navigate("/profile", { state: { tab: 'orders' } });
              }}
              className="w-full bg-[#1e3a8a] hover:bg-blue-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg hover:shadow-blue-900/20 active:scale-[0.98]"
            >
              Xem đơn hàng
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
