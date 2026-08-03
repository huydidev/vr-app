import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import PriceHistoryModal from './PriceHistoryModal';
import ProductViewModal from './ProductViewModal';
import ProductForm from './ProductForm';

export default function ProductManage() {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [selectedProductForPrice, setSelectedProductForPrice] = useState(null);
  const [selectedProductForView, setSelectedProductForView] = useState(null);
  
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null);

  // Thêm Toast và Confirm Modal
  const [toastMsg, setToastMsg] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError });
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (error) {
      console.error('Lỗi khi lấy sản phẩm:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const confirmDelete = (id) => {
    setConfirmDeleteId(id);
  };

  const executeDelete = async () => {
    if (!confirmDeleteId) return;
    
    try {
      const res = await fetch(`${API_URL}/api/products/${confirmDeleteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        showToast('Xoá sản phẩm thành công!');
        fetchProducts();
      } else {
        showToast('Xoá thất bại', true);
      }
    } catch (error) {
      console.error('Lỗi khi xoá sản phẩm:', error);
      showToast('Lỗi hệ thống khi xoá', true);
    } finally {
      setConfirmDeleteId(null);
    }
  };

  if (loading) return <div className="p-8 text-center">Đang tải dữ liệu...</div>;

  const filteredProducts = products.filter(p => 
    p.ten.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-full -mt-2">
      <div className="flex justify-between items-center mb-4 gap-4">
        <div className="relative flex-1 max-w-md">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Tìm kiếm theo mã SP hoặc tên..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#1e3a8a] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to="/admin/product-types"
            className="bg-white text-slate-700 border border-slate-300 px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-50 transition shadow-sm whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Danh mục SP
          </Link>
          <button 
            onClick={() => { setEditProductId(null); setIsProductFormOpen(true); }}
            className="bg-[#1e3a8a] text-white px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-800 transition shadow-md whitespace-nowrap"
          >
            + Thêm Sản phẩm
          </button>
        </div>
      </div>

      {/* Custom Toast Notification */}
      {toastMsg && (
        <div className={`fixed top-6 right-6 z-[9999] px-6 py-3 rounded-lg shadow-lg text-sm font-bold text-white flex items-center gap-2 transform transition-all duration-300 ${toastMsg.isError ? 'bg-red-500' : 'bg-emerald-500'}`}>
          {toastMsg.isError ? '❌' : '✅'} {toastMsg.msg}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center transform transition-all">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Xác nhận xoá</h3>
            <p className="text-sm text-slate-500 mb-6">Bạn có chắc chắn muốn xoá sản phẩm này không? Hành động này không thể hoàn tác.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setConfirmDeleteId(null)} className="px-5 py-2.5 rounded-lg font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">Hủy bỏ</button>
              <button onClick={executeDelete} className="px-5 py-2.5 rounded-lg font-bold text-white bg-red-600 hover:bg-red-700 transition-colors">Đồng ý Xoá</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-auto h-[calc(100vh-220px)]">
        <table className="w-full text-left text-sm min-w-max">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 font-medium">Mã SP</th>
              <th className="px-4 py-3 font-medium">Hình ảnh</th>
              <th className="px-4 py-3 font-medium">Tên sản phẩm</th>
              <th className="px-4 py-3 font-medium">Danh mục</th>
              <th className="px-4 py-3 font-medium">Tồn kho</th>
              <th className="px-4 py-3 font-medium">AR/3D</th>
              <th className="px-4 py-3 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-8 text-slate-500">
                  {searchQuery ? 'Không tìm thấy sản phẩm phù hợp.' : 'Chưa có sản phẩm nào.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-600 font-mono text-xs">{p.id}</td>
                  <td className="px-4 py-3">
                    <img 
                      src={p.hinh_anh_url || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'} 
                      alt={p.ten} 
                      className="w-12 h-12 object-cover rounded bg-slate-100"
                      onError={(e) => { e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="50" height="50"><rect width="50" height="50" fill="%23e2e8f0"/></svg>'; }}
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <button 
                      onClick={() => setSelectedProductForView(p)} 
                      className="hover:text-[#1e3a8a] hover:underline transition-colors text-left font-bold" 
                      title="Xem chi tiết sản phẩm"
                    >
                      {p.ten}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="px-2 py-1 bg-blue-50 text-[#1e3a8a] rounded text-xs font-medium border border-blue-100">{p.danh_muc}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-medium">
                    {p.ton_kho}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.has_3d === 1 ? (
                      <span className="px-2 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-medium border border-emerald-100">Có</span>
                    ) : (
                      <span className="text-slate-400 text-xs">Không</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => {
                          setSelectedProductForPrice(p);
                          setIsPriceModalOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded transition-colors"
                      >
                        Giá
                      </button>
                      <button 
                        onClick={() => { setEditProductId(p.id); setIsProductFormOpen(true); }}
                        className="px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded transition-colors"
                      >
                        Sửa
                      </button>
                      <button 
                        onClick={() => confirmDelete(p.id)}
                        className="px-3 py-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded transition-colors"
                      >
                        Xoá
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PriceHistoryModal 
        isOpen={isPriceModalOpen} 
        onClose={() => {
          setIsPriceModalOpen(false);
          setSelectedProductForPrice(null);
        }} 
        product={selectedProductForPrice}
        onSuccess={() => fetchProducts()}
      />

      <ProductViewModal 
        isOpen={!!selectedProductForView} 
        onClose={() => setSelectedProductForView(null)} 
        product={selectedProductForView}
        onEdit={(id) => {
          setSelectedProductForView(null);
          setEditProductId(id);
          setIsProductFormOpen(true);
        }}
      />

      <ProductForm 
        isOpen={isProductFormOpen}
        onClose={() => setIsProductFormOpen(false)}
        productId={editProductId}
        onSuccess={() => {
          setIsProductFormOpen(false);
          fetchProducts();
        }}
      />
    </div>
  );
}
