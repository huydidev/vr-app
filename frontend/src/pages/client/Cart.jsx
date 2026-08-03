import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { btn, text } from '@/theme';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState([]);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cart`, {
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

  const updateQuantity = async (cart_item_id, newQuantity) => {
    if (newQuantity < 0) return;
    
    try {
      const res = await fetch(`${API_URL}/api/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: cart_item_id, so_luong: newQuantity })
      });
      if (res.ok) {
        fetchCart();
      }
    } catch (error) {
      console.error('Lỗi cập nhật số lượng:', error);
    }
  };

  const removeItem = async (cart_item_id) => {
    try {
      const res = await fetch(`${API_URL}/api/cart/remove/${cart_item_id}`, {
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

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedItems(items.map(item => item.cart_item_id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(i => i !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const selectedTotal = items.filter(item => selectedItems.includes(item.cart_item_id)).reduce((sum, item) => sum + (item.gia * item.so_luong), 0);
  
  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      alert("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán");
      return;
    }
    localStorage.setItem('checkoutItems', JSON.stringify(selectedItems));
    navigate('/checkout');
  };

  return (
    <div className="max-w-6xl mx-auto pt-4 pb-8 px-4">
      <h1 className="text-2xl font-medium text-slate-800 mb-6">Giỏ hàng của bạn</h1>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-sm border border-gray-200 shadow-sm">
          <img src="https://deo.shopeemobile.com/shopee/shopee-pcmall-live-sg/9bdd8040b334d31946f49e36beaf32db.png" alt="Giỏ hàng trống" className="w-32 mx-auto mb-4 opacity-70" />
          <p className="text-slate-500 mb-6 font-medium">Giỏ hàng của bạn còn trống</p>
          <Link to="/san-pham" className="bg-[#1e3a8a] hover:bg-[#172554] text-white px-10 py-2.5 rounded-sm font-medium transition-colors">
            MUA NGAY
          </Link>
        </div>
      ) : (
        <div className="relative">
          {/* Header Bảng */}
          <div className="bg-white rounded-sm shadow-sm border border-slate-200 p-4 mb-4 hidden md:flex items-center text-sm font-medium text-slate-500">
            <div className="flex items-center px-4 w-12">
              <input type="checkbox" className="w-4 h-4 cursor-pointer accent-[#1e3a8a]" checked={items.length > 0 && selectedItems.length === items.length} onChange={handleSelectAll} />
            </div>
            <div className="flex-1 text-slate-800 text-base">Sản Phẩm</div>
            <div className="w-32 text-center">Đơn Giá</div>
            <div className="w-32 text-center">Số Lượng</div>
            <div className="w-32 text-center">Số Tiền</div>
            <div className="w-24 text-center">Thao Tác</div>
          </div>

          {/* Danh sách */}
          <div className="bg-white rounded-sm shadow-sm border border-slate-200 mb-6">
            {items.map((item, index) => (
              <div key={item.id} className={`p-4 flex flex-col md:flex-row md:items-center gap-4 hover:bg-slate-50/50 transition-colors ${index !== items.length - 1 ? 'border-b border-slate-100' : ''}`}>
                <div className="flex items-center px-0 md:px-4">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 cursor-pointer accent-[#1e3a8a]"
                    checked={selectedItems.includes(item.cart_item_id)}
                    onChange={() => handleSelectItem(item.cart_item_id)}
                  />
                </div>
                <div className="flex-1 flex gap-4 items-center">
                  <Link to={`/product/${item.id}`}>
                    <img 
                      src={item.hinh_anh_url} 
                      alt={item.ten} 
                      className="w-20 h-20 object-cover border border-slate-200 bg-gray-50"
                    />
                  </Link>
                  <div className="flex flex-col justify-center">
                    <Link to={`/product/${item.id}`} className="text-slate-800 hover:text-[#1e3a8a] transition-colors line-clamp-2">
                      {item.ten}
                    </Link>
                    <p className="text-sm text-slate-500 mt-1">{item.danh_muc}</p>
                    {item.phan_loai && (
                      <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded mt-1 inline-block w-fit">
                        {item.phan_loai}
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Responsive details */}
                <div className="flex items-center justify-between md:hidden mt-2">
                  <div className="text-[#1e3a8a] font-medium">{(item.gia * item.so_luong).toLocaleString('vi-VN')} đ</div>
                  <div className="flex items-center gap-1 border border-slate-200 rounded-sm p-0.5">
                    <button onClick={() => updateQuantity(item.cart_item_id, item.so_luong - 1)} className="w-7 h-7 flex items-center justify-center text-slate-600 bg-white hover:bg-slate-50 border-r border-slate-200">-</button>
                    <span className="w-10 text-center text-sm font-medium">{item.so_luong}</span>
                    <button onClick={() => updateQuantity(item.cart_item_id, item.so_luong + 1)} className="w-7 h-7 flex items-center justify-center text-slate-600 bg-white hover:bg-slate-50 border-l border-slate-200">+</button>
                  </div>
                </div>

                {item.gia_goc ? (
                  <div className="w-32 text-center hidden md:flex flex-col items-center justify-center">
                    <span className="text-slate-400 line-through text-xs font-medium">{item.gia_goc.toLocaleString('vi-VN')} đ</span>
                    <span className="font-medium text-slate-800">{item.gia.toLocaleString('vi-VN')} đ</span>
                  </div>
                ) : (
                  <div className="w-32 text-center font-medium text-slate-600 hidden md:block">
                    {item.gia.toLocaleString('vi-VN')} đ
                  </div>
                )}
                <div className="w-32 hidden md:flex justify-center">
                  <div className="flex items-center border border-slate-300 rounded-sm overflow-hidden">
                    <button onClick={() => updateQuantity(item.cart_item_id, item.so_luong - 1)} className="w-8 h-8 flex items-center justify-center text-slate-600 bg-white hover:bg-slate-50 border-r border-slate-300 transition-colors">-</button>
                    <input type="text" readOnly value={item.so_luong} className="w-12 h-8 text-center text-sm text-slate-800 bg-white outline-none" />
                    <button onClick={() => updateQuantity(item.cart_item_id, item.so_luong + 1)} className="w-8 h-8 flex items-center justify-center text-slate-600 bg-white hover:bg-slate-50 border-l border-slate-300 transition-colors">+</button>
                  </div>
                </div>
                <div className="w-32 text-center font-medium text-blue-600 hidden md:block">
                  {(item.gia * item.so_luong).toLocaleString('vi-VN')} đ
                </div>
                <div className="w-24 text-center hidden md:block">
                  <button onClick={() => removeItem(item.cart_item_id)} className="text-slate-800 hover:text-blue-600 transition-colors text-sm font-medium">Xóa</button>
                </div>
                <div className="md:hidden text-right">
                  <button onClick={() => removeItem(item.cart_item_id)} className="text-slate-500 hover:text-blue-600 text-sm">Xóa</button>
                </div>
              </div>
            ))}
          </div>

          {/* Sticky Footer */}
          <div className="sticky bottom-0 bg-white rounded-sm shadow-[0_-4px_10px_rgba(0,0,0,0.05)] border border-slate-200 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center z-40 gap-4">
            <div className="flex items-center gap-4 w-full md:w-auto mb-4 md:mb-0">
              <input type="checkbox" className="w-4 h-4 cursor-pointer accent-[#1e3a8a]" checked={items.length > 0 && selectedItems.length === items.length} onChange={handleSelectAll} id="selectAllFooter" />
              <label htmlFor="selectAllFooter" className="cursor-pointer text-slate-800">Chọn Tất Cả ({items.length})</label>
            </div>
            
            <div className="flex flex-col md:flex-row items-end md:items-center gap-2 md:gap-6 w-full md:w-auto">
              <div className="text-slate-800 text-base">
                Tổng thanh toán ({selectedItems.length} Sản phẩm): <span className="text-2xl md:text-3xl text-blue-600 font-medium ml-2">{selectedTotal.toLocaleString('vi-VN')} đ</span>
              </div>
              <button onClick={handleCheckout} className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-3 rounded-sm font-medium transition-colors w-full md:w-auto text-center text-lg disabled:bg-slate-300" disabled={selectedItems.length === 0}>
                Mua Hàng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
