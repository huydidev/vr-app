import { API_URL } from '../../config';
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/hooks/useAuth";
import Quill from 'quill';
import 'quill/dist/quill.snow.css';

const BaseImage = Quill.import('formats/image');
class CustomImage extends BaseImage {
  static create(value) {
    const node = super.create(value);
    if (typeof value === 'object') {
      if (value.src) node.setAttribute('src', value.src);
      if (value.width) node.setAttribute('width', value.width);
      if (value.height) node.setAttribute('height', value.height);
      if (value.style) node.setAttribute('style', value.style);
    } else {
      node.setAttribute('src', value);
    }
    return node;
  }
  static formats(domNode) {
    return ['width', 'height', 'style'].reduce((formats, attribute) => {
      if (domNode.hasAttribute(attribute)) {
        formats[attribute] = domNode.getAttribute(attribute);
      }
      return formats;
    }, {});
  }
}
Quill.register(CustomImage, true);

export default function PromotionManage() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();
  
  const [showForm, setShowForm] = useState(false);
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [formData, setFormData] = useState({ id: '', ma_code: '', giam_gia: '', ngay_bat_dau: '', ngay_het_han: '', ap_dung_cho_danh_muc: '', noi_dung: '', so_luong: '', giam_toi_da: '', dieu_kien_don_hang: '', dieu_kien_san_pham: '', kieu_khuyen_mai: 'CODE', hinh_anh_url: '', vi_tri_hinh_anh: 'top' });
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const quillRef = useRef(null);

  const quillInstance = useRef(null);

  useEffect(() => {
    if (showEditorModal && quillRef.current && !quillInstance.current) {
      const imageHandler = () => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
          const file = input.files[0];
          if (!file) return;
          const uploadData = new FormData();
          uploadData.append('file', file);
          try {
            const res = await fetch(`${API_URL}/api/upload`, {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${token}` },
              body: uploadData
            });
            if (res.ok) {
              const data = await res.json();
              const range = quillInstance.current.getSelection(true);
              quillInstance.current.insertEmbed(range.index, 'image', `${API_URL}${data.url}`);
            } else {
              alert('Lỗi upload ảnh');
            }
          } catch (e) {
            console.error(e);
            alert('Lỗi kết nối upload');
          }
        };
      };

      quillInstance.current = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: {
            container: [
              [{ header: [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike', 'blockquote'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              [{ color: [] }, { background: [] }],
              [{ align: [] }],
              ['link', 'image'],
              ['clean']
            ],
            handlers: {
              image: imageHandler
            }
          }
        }
      });

      quillInstance.current.on('text-change', () => {
        setFormData(prev => ({...prev, noi_dung: quillInstance.current.root.innerHTML}));
      });
    }

    if (showEditorModal && quillInstance.current && formData.noi_dung !== quillInstance.current.root.innerHTML) {
      // Show absolute URLs in editor
      const displayContent = formData.noi_dung ? formData.noi_dung.replace(/src="\/uploads\//g, `src="${API_URL}/uploads/`) : '';
      if (displayContent !== quillInstance.current.root.innerHTML) {
        quillInstance.current.root.innerHTML = displayContent;
      }
    }

    if (!showEditorModal) {
      quillInstance.current = null;
    }
  }, [showEditorModal, token, formData.noi_dung]);

  useEffect(() => {
    fetchPromotions();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products/categories`);
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
    }
  };

  const fetchPromotions = async () => {
    try {
      const res = await fetch(`${API_URL}/api/promotions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPromotions(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải khuyến mãi:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (promo) => {
    setFormData({
      id: promo.id,
      ma_code: promo.ma_code,
      giam_gia: promo.giam_gia,
      ngay_bat_dau: promo.ngay_bat_dau ? promo.ngay_bat_dau.split('T')[0] : '',
      ngay_het_han: promo.ngay_het_han ? promo.ngay_het_han.split('T')[0] : '',
      ap_dung_cho_danh_muc: promo.ap_dung_cho_danh_muc || '',
      noi_dung: promo.noi_dung || '',
      so_luong: promo.so_luong || '',
      giam_toi_da: promo.giam_toi_da || '',
      dieu_kien_don_hang: promo.dieu_kien_don_hang || '',
      dieu_kien_san_pham: promo.dieu_kien_san_pham || '',
      kieu_khuyen_mai: promo.kieu_khuyen_mai || 'CODE',
      hinh_anh_url: promo.hinh_anh_url || '',
      vi_tri_hinh_anh: promo.vi_tri_hinh_anh || 'top'
    });
    setShowForm(true);
  };

  const handleDelete = async (id, ma_code) => {
    if (!window.confirm(`Bạn có chắc muốn xóa mã "${ma_code}"?`)) return;
    try {
      const res = await fetch(`${API_URL}/api/promotions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchPromotions();
      }
    } catch (error) {
      console.error(error);
      alert("Lỗi xóa");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    // Normalize image URLs before saving to DB
    const finalNoiDung = formData.noi_dung ? formData.noi_dung.replace(new RegExp(API_URL, 'g'), '') : '';
    
    try {
      const isEdit = Boolean(formData.id);
      const url = isEdit 
        ? `${API_URL}/api/promotions/${formData.id}`
        : `${API_URL}/api/promotions`;
        
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ma_code: formData.ma_code,
          giam_gia: parseInt(formData.giam_gia),
          ngay_bat_dau: formData.ngay_bat_dau || null,
          ngay_het_han: formData.ngay_het_han,
          ap_dung_cho_danh_muc: formData.ap_dung_cho_danh_muc || null,
          noi_dung: finalNoiDung || null,
          so_luong: parseInt(formData.so_luong) || 0,
          giam_toi_da: parseInt(formData.giam_toi_da) || 0,
          dieu_kien_don_hang: parseInt(formData.dieu_kien_don_hang) || 0,
          dieu_kien_san_pham: parseInt(formData.dieu_kien_san_pham) || 0,
          hinh_anh_url: formData.hinh_anh_url || null,
          vi_tri_hinh_anh: formData.vi_tri_hinh_anh || 'top',
          kieu_khuyen_mai: formData.kieu_khuyen_mai || 'CODE'
        })
      });

      if (res.ok) {
        setShowForm(false);
        setFormData({ id: '', ma_code: '', giam_gia: '', ngay_bat_dau: '', ngay_het_han: '', ap_dung_cho_danh_muc: '', noi_dung: '', so_luong: '', giam_toi_da: '', dieu_kien_don_hang: '', dieu_kien_san_pham: '', kieu_khuyen_mai: 'CODE', hinh_anh_url: '', vi_tri_hinh_anh: 'top' });
        fetchPromotions();
      } else {
        const err = await res.json();
        alert(err.message);
      }
    } catch (error) {
      console.error(error);
      alert("Lỗi hệ thống");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Khuyến mãi & Marketing</h1>
          <p className="text-slate-500 mt-1 font-medium">Quản lý mã giảm giá và các chương trình ưu đãi</p>
        </div>
        {!showForm && (
          <button 
            onClick={() => {
              setFormData({ id: '', ma_code: '', giam_gia: '', ngay_bat_dau: '', ngay_het_han: '', ap_dung_cho_danh_muc: '', noi_dung: '', so_luong: '', giam_toi_da: '', kieu_khuyen_mai: 'CODE', dieu_kien_don_hang: '', dieu_kien_san_pham: '', hinh_anh_url: '', vi_tri_hinh_anh: 'top' });
              setShowForm(true);
            }}
            className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-sm"
          >
            + Thêm Khuyến mãi
          </button>
        )}
      </div>

      {showForm && createPortal(
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-6 text-slate-800">{formData.id ? 'Sửa Khuyến Mãi' : 'Thêm Khuyến Mãi Mới'}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="md:col-span-2 bg-blue-50 p-3 rounded-lg border border-blue-100 text-blue-800 text-sm">
                <span className="font-bold">Lưu ý:</span> Khuyến mãi áp dụng cho <b>Tất cả danh mục</b> sẽ <b>tự động</b> áp dụng giảm giá trực tiếp lên mọi sản phẩm.
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mã Code (Để trống sẽ tự tạo mã)</label>
                <input type="text" value={formData.ma_code} onChange={e => setFormData({...formData, ma_code: e.target.value.toUpperCase()})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50" placeholder="VD: SUMMER20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Giảm giá (%) *</label>
                <input type="number" min="1" max="100" value={formData.giam_gia} onChange={e => setFormData({...formData, giam_gia: e.target.value})} required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="10" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Số lượng (Bỏ trống = Không giới hạn)</label>
                <input type="number" min="0" value={formData.so_luong} onChange={e => setFormData({...formData, so_luong: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="VD: 100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Giảm tối đa (VNĐ) (Bỏ trống = Không giới hạn)</label>
                <input type="number" min="0" value={formData.giam_toi_da} onChange={e => setFormData({...formData, giam_toi_da: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="VD: 500000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Đơn hàng tối thiểu (VNĐ) (Voucher)</label>
                <input type="number" min="0" value={formData.dieu_kien_don_hang} onChange={e => setFormData({...formData, dieu_kien_don_hang: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="VD: 500000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Giá SP tối thiểu (VNĐ) (Tự động trừ)</label>
                <input type="number" min="0" value={formData.dieu_kien_san_pham} onChange={e => setFormData({...formData, dieu_kien_san_pham: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" placeholder="VD: 100000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ngày bắt đầu (Tùy chọn)</label>
                <input type="date" value={formData.ngay_bat_dau || ''} onChange={e => setFormData({...formData, ngay_bat_dau: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Ngày hết hạn *</label>
                <input type="date" value={formData.ngay_het_han} onChange={e => setFormData({...formData, ngay_het_han: e.target.value})} required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Danh mục áp dụng (Tuỳ chọn)</label>
                <select value={formData.ap_dung_cho_danh_muc} onChange={e => setFormData({...formData, ap_dung_cho_danh_muc: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                  <option value="">-- Tất cả danh mục --</option>
                  {categories.map((cat, idx) => (
                    <option key={idx} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">Nội dung Bài viết / Quảng cáo</label>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center flex flex-col items-center justify-center gap-3">
                  <svg className="w-12 h-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  <p className="text-slate-600 font-medium">Bạn có thể tạo một bài viết chi tiết, chèn hình ảnh để giới thiệu về chương trình khuyến mãi này.</p>
                  <button 
                    type="button" 
                    onClick={() => setShowEditorModal(true)}
                    className="mt-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm flex items-center gap-2"
                  >
                    Mở Trình Soạn Thảo
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors">Hủy</button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm transition-colors">{saving ? 'Đang lưu...' : 'Lưu lại'}</button>
            </div>
          </form>
        </div>,
        document.body
      )}

      {showEditorModal && createPortal(
        <div className="fixed inset-0 bg-slate-50 z-[99999] flex flex-col animate-in fade-in duration-200">
          {/* Header Modal */}
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm z-10">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              Soạn thảo Bài viết Khuyến mãi
            </h2>
            <button 
              type="button" 
              onClick={() => setShowEditorModal(false)}
              className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm"
            >
              Lưu & Đóng
            </button>
          </div>
          {/* Editor Container */}
          <div className="flex-1 flex flex-col overflow-hidden items-center p-0 md:p-6 bg-slate-100">
            <div className="w-full max-w-5xl flex-1 bg-white flex flex-col shadow-xl border border-slate-300 md:rounded-t-lg overflow-hidden">
              <div ref={quillRef} className="flex-1 text-base overflow-hidden flex flex-col"></div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Loại & Mã</th>
                <th className="px-6 py-4 font-semibold">Phần trăm giảm (%)</th>
                <th className="px-6 py-4 font-semibold">Giảm tối đa</th>
                <th className="px-6 py-4 font-semibold">T.Gian áp dụng</th>
                <th className="px-6 py-4 font-semibold">ĐK Đơn / ĐK SP</th>
                <th className="px-6 py-4 font-semibold">Danh mục</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-6">Đang tải...</td></tr>
              ) : promotions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có mã khuyến mãi nào
                  </td>
                </tr>
              ) : (
                promotions.map((p) => {
                  const isExpired = new Date(p.ngay_het_han) < new Date(new Date().setHours(0,0,0,0));
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        {!p.ap_dung_cho_danh_muc ? (
                          <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">AUTO SALE</span>
                        ) : (
                          <span className="font-bold text-blue-600">{p.ma_code}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">{p.giam_gia}%</td>
                      <td className="px-6 py-4 text-slate-600 font-medium">{p.giam_toi_da > 0 ? `${p.giam_toi_da.toLocaleString('vi-VN')} ₫` : 'Không giới hạn'}</td>
                      <td className="px-6 py-4 text-slate-500">
                        {p.ngay_bat_dau ? `${new Date(p.ngay_bat_dau).toLocaleDateString('vi-VN')} - ` : ''}
                        {new Date(p.ngay_het_han).toLocaleDateString('vi-VN')}
                        {isExpired && <span className="ml-2 text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full">Hết hạn</span>}
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">
                        {p.dieu_kien_don_hang > 0 && <div>Đơn: {p.dieu_kien_don_hang.toLocaleString('vi-VN')}đ</div>}
                        {p.dieu_kien_san_pham > 0 && <div>SP: {p.dieu_kien_san_pham.toLocaleString('vi-VN')}đ</div>}
                        {!p.dieu_kien_don_hang && !p.dieu_kien_san_pham && <span className="text-slate-400">Không có</span>}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                        {p.ap_dung_cho_danh_muc ? (
                          <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs border border-blue-100">{p.ap_dung_cho_danh_muc}</span>
                        ) : (
                          <span className="px-2 py-1 rounded bg-slate-100 text-slate-500 text-xs">Tất cả</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleEdit(p)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors mr-2">✏️</button>
                        <button onClick={() => handleDelete(p.id, p.ma_code)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors">🗑️</button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
