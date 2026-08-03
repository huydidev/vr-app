import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { API_URL } from "../../config";

export default function ArBanner() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        }
      } catch (error) {
        console.error("Lỗi:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Vui lòng đăng nhập!");
      return;
    }

    setAddingToCart(true);
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ san_pham_id: product.id, so_luong: 1 })
      });

      if (res.ok) {
        setMessage("✅ Đã thêm vào giỏ!");
        // Theo chuẩn Apple, ta có thể báo cho iOS biết để gửi sự kiện (nếu dùng Apple Pay)
        // Nhưng ở Web chuẩn, ta hiển thị text là đủ.
      } else {
        setMessage("❌ Có lỗi xảy ra");
      }
    } catch (error) {
      setMessage("❌ Lỗi hệ thống");
    } finally {
      setAddingToCart(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  if (loading || !product) return (
    <div className="w-full min-h-[100px] flex items-center justify-center p-4 bg-white/80 backdrop-blur-md">
      <span className="text-sm font-bold text-red-500">{message || "Đang tải..."}</span>
    </div>
  );

  return (
    <div className="w-full min-h-[100px] flex items-center justify-between p-4 bg-white shadow-xl font-sans" style={{ m: 0 }}>
      <div className="flex items-center gap-4 flex-1">
        {product.hinh_anh_url && (
          <img src={product.hinh_anh_url} alt={product.ten} className="w-16 h-16 object-cover rounded-lg border border-gray-100" />
        )}
        <div className="flex flex-col">
          <h3 className="font-bold text-gray-900 text-sm line-clamp-1">{product.ten}</h3>
          <p className="text-blue-600 font-bold mt-0.5">{product.gia.toLocaleString("vi-VN")} ₫</p>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1 ml-4">
        <button
          onClick={handleAddToCart}
          disabled={addingToCart || product.ton_kho <= 0}
          className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-full hover:bg-slate-800 disabled:bg-gray-400 whitespace-nowrap shadow-md active:scale-95 transition-transform"
        >
          {addingToCart ? "..." : (product.ton_kho > 0 ? "+ Thêm vào giỏ" : "Hết hàng")}
        </button>
        {message && <span className="text-xs font-semibold text-green-600">{message}</span>}
      </div>
    </div>
  );
}
