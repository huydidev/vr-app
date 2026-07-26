import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { btn, text } from '@/theme';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch (error) {
      console.error('Lỗi khi tải giỏ hàng:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchCart();
  }, [token]);

  const updateQuantity = async (san_pham_id, newQuantity) => {
    if (newQuantity < 0) return;
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ san_pham_id, so_luong: newQuantity })
      });
      if (res.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Lỗi cập nhật số lượng:', error);
    }
  };

  const removeItem = async (san_pham_id) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/cart/remove/${san_pham_id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Lỗi xoá sản phẩm:', error);
    }
  };

  if (!token) {
    return (
      <div className="text-center py-24 text-slate-500">
        <h2 className="text-xl font-medium mb-4">Bạn chưa đăng nhập</h2>
        <p className="mb-6">Vui lòng đăng nhập để xem giỏ hàng của bạn.</p>
        <button 
          onClick={() => navigate('/login')}
          className={`${btn.primary} px-6 py-2`}
        >
          Đăng nhập ngay
        </button>
      </div>
    );
  }

  if (loading) return <div className="p-8 text-center text-slate-500">Đang tải giỏ hàng...</div>;

  const items = cart?.items || [];

  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className={`${text.h1} mb-8`}>Giỏ hàng của bạn</h1>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded border border-gray-200">
          <p className="text-lg text-slate-500 mb-6">Giỏ hàng đang trống.</p>
          <Link to="/san-pham" className={`${btn.primary} px-6 py-3`}>
            Tiếp tục mua sắm
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={item.id} className="flex gap-4 p-4 border border-gray-200 rounded items-center bg-white">
                <img 
                  src={item.hinh_anh_url} 
                  alt={item.ten} 
                  className="w-24 h-24 object-cover rounded bg-gray-50 mix-blend-multiply"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{item.ten}</h3>
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mt-1">{item.danh_muc}</p>
                  <p className="text-slate-900 font-bold mt-2">{item.gia.toLocaleString('vi-VN')} đ</p>
                </div>
                
                <div className="flex flex-col items-end gap-3">
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Xoá
                  </button>
                  <div className="flex items-center gap-3 border border-slate-200 rounded-lg px-2 py-1">
                    <button 
                      onClick={() => updateQuantity(item.id, item.so_luong - 1)}
                      className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded"
                    >
                      -
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.so_luong}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.so_luong + 1)}
                      className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gray-50 p-6 rounded h-fit border border-gray-200">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Tổng quan đơn hàng</h2>
            <div className="flex justify-between items-center mb-4 text-slate-600 text-sm">
              <span>Tạm tính ({items.length} sản phẩm):</span>
              <span className="font-medium text-slate-900">{cart?.tong_tien?.toLocaleString('vi-VN')} đ</span>
            </div>
            <div className="flex justify-between items-center mb-6 text-slate-600 text-sm pb-6 border-b border-gray-200">
              <span>Phí giao hàng:</span>
              <span className="font-medium text-emerald-600">Miễn phí</span>
            </div>
            <div className="flex justify-between items-center mb-8">
              <span className="text-lg font-bold text-slate-900">Tổng cộng:</span>
              <span className="text-xl font-bold text-red-600">{cart?.tong_tien?.toLocaleString('vi-VN')} đ</span>
            </div>
            <Link to="/checkout" className={`${btn.primary} w-full py-3 text-base block text-center`}>
              Tiến hành Thanh toán
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
