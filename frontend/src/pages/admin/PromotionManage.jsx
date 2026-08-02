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
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL, ACTIVE, INACTIVE
  const [searchQuery, setSearchQuery] = useState('');
  const [viewPromotion, setViewPromotion] = useState(null);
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

  const counts = useMemo(() => {
    return {
      all: promotions.length,
      active: promotions.filter(p => new Date(p.ngay_het_han) >= new Date(new Date().setHours(0,0,0,0))).length,
      inactive: promotions.filter(p => new Date(p.ngay_het_han) < new Date(new Date().setHours(0,0,0,0))).length
    };
  }, [promotions]);

  const filteredPromotions = useMemo(() => {
    return promotions.filter(p => {
      const isExpired = new Date(p.ngay_het_han) < new Date(new Date().setHours(0,0,0,0));
      
      const matchesSearch = p.ma_code?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.ap_dung_cho_danh_muc?.toLowerCase().includes(searchQuery.toLowerCase());

      if (searchQuery && !matchesSearch) return false;
      if (filterStatus === 'ACTIVE') return !isExpired;
      if (filterStatus === 'INACTIVE') return isExpired;
      return true;
    });
  }, [promotions, filterStatus, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">
      <div className="flex flex-col md:flex-row gap-4 mb-4 md:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
          <button onClick={() => setFilterStatus('ALL')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${filterStatus === 'ALL' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}>
            Tất cả <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${filterStatus === 'ALL' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}>{counts.all}</span>
          </button>
          <button onClick={() => setFilterStatus('ACTIVE')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${filterStatus === 'ACTIVE' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}>
            Đang hoạt động <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${filterStatus === 'ACTIVE' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}>{counts.active}</span>
          </button>
          <button onClick={() => setFilterStatus('INACTIVE')} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${filterStatus === 'INACTIVE' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'}`}>
            Hết hạn <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${filterStatus === 'INACTIVE' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}>{counts.inactive}</span>
          </button>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto shrink-0">
          <div className="relative w-full md:w-72 shrink-0">
            <input
              type="text"
              placeholder="Tìm mã, danh mục..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm"
            />
            <svg className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          {!showForm && (
            <button 
              onClick={() => {
                setFormData({ id: '', ma_code: '', giam_gia: '', ngay_bat_dau: '', ngay_het_han: '', ap_dung_cho_danh_muc: '', noi_dung: '', so_luong: '', giam_toi_da: '', kieu_khuyen_mai: 'CODE', dieu_kien_don_hang: '', dieu_kien_san_pham: '', hinh_anh_url: '', vi_tri_hinh_anh: 'top' });
                setShowForm(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-all shadow-sm shrink-0 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Thêm Khuyến mãi
            </button>
          )}
        </div>
      </div>

      {showForm && createPortal(
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-[90vw] h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <h2 className="text-xl font-bold text-slate-800">{formData.id ? 'Sửa Khuyến Mãi' : 'Thêm Khuyến Mãi Mới'}</h2>
              <button 
                type="button"
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto bg-slate-50/50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                
                {/* CỘT 1: THÔNG TIN CƠ BẢN */}
                <div className="flex flex-col gap-5">
                  <h3 className="text-base font-bold text-slate-800 border-b border-slate-200 pb-2">Thông tin cơ bản</h3>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Mã Code (Trống = Tự tạo)</label>
                    <input type="text" value={formData.ma_code} onChange={e => setFormData({...formData, ma_code: e.target.value.toUpperCase()})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm disabled:opacity-50" placeholder="VD: SUMMER20" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Giảm giá (%) *</label>
                    <input type="number" min="1" max="100" value={formData.giam_gia} onChange={e => setFormData({...formData, giam_gia: e.target.value})} required className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" placeholder="10" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Số lượng (Trống = Vô hạn)</label>
                    <input type="number" min="0" value={formData.so_luong} onChange={e => setFormData({...formData, so_luong: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" placeholder="VD: 100" />
                  </div>
                </div>

                {/* CỘT 2: ĐIỀU KIỆN & GIỚI HẠN */}
                <div className="flex flex-col gap-5">
                  <h3 className="text-base font-bold text-slate-800 border-b border-slate-200 pb-2">Điều kiện & Giới hạn</h3>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Giảm tối đa (VNĐ)</label>
                    <input type="number" min="0" value={formData.giam_toi_da} onChange={e => setFormData({...formData, giam_toi_da: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" placeholder="VD: 500000" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Đơn tối thiểu (VNĐ)</label>
                    <input type="number" min="0" value={formData.dieu_kien_don_hang} onChange={e => setFormData({...formData, dieu_kien_don_hang: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" placeholder="VD: 500000" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Giá SP tối thiểu (VNĐ)</label>
                    <input type="number" min="0" value={formData.dieu_kien_san_pham} onChange={e => setFormData({...formData, dieu_kien_san_pham: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" placeholder="VD: 100000" />
                  </div>
                </div>

                {/* CỘT 3: THỜI GIAN & DANH MỤC */}
                <div className="flex flex-col gap-5">
                  <h3 className="text-base font-bold text-slate-800 border-b border-slate-200 pb-2">Thời gian & Phân loại</h3>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Ngày bắt đầu</label>
                    <input type="date" value={formData.ngay_bat_dau || ''} onChange={e => setFormData({...formData, ngay_bat_dau: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Ngày hết hạn *</label>
                    <input type="date" value={formData.ngay_het_han} onChange={e => setFormData({...formData, ngay_het_han: e.target.value})} required className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Danh mục áp dụng</label>
                    <select value={formData.ap_dung_cho_danh_muc} onChange={e => setFormData({...formData, ap_dung_cho_danh_muc: e.target.value})} className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 text-sm">
                      <option value="">-- Tất cả danh mục --</option>
                      {categories.map((cat, idx) => (
                        <option key={idx} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              <div className="max-w-5xl mx-auto mt-6">
                <div className="bg-blue-50/80 p-3 rounded-lg border border-blue-100 text-blue-800 text-sm mb-5">
                  <span className="font-bold">Lưu ý:</span> Khuyến mãi áp dụng cho <b>Tất cả danh mục</b> sẽ <b>tự động</b> áp dụng giảm giá trực tiếp lên mọi sản phẩm.
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-slate-700">Nội dung chi tiết</label>
                  <button 
                    type="button" 
                    onClick={() => setShowEditorModal(true)}
                    className="w-full px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg border border-slate-300 transition-colors shadow-sm text-sm"
                  >
                    Mở Trình Soạn Thảo Bài Viết / Quảng Cáo
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
              <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-xl transition-colors">Hủy</button>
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

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-170px)]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 shadow-sm text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">Loại & Mã</th>
                <th className="px-4 py-3 font-semibold text-center w-24">Giảm (%)</th>
                <th className="px-4 py-3 font-semibold">Giảm tối đa</th>
                <th className="px-4 py-3 font-semibold">T.Gian áp dụng</th>
                <th className="px-4 py-3 font-semibold">ĐK Đơn / SP</th>
                <th className="px-4 py-3 font-semibold">Danh mục</th>
                <th className="px-4 py-3 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-6">Đang tải...</td></tr>
              ) : filteredPromotions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có mã khuyến mãi nào
                  </td>
                </tr>
              ) : (
                filteredPromotions.map((p) => {
                  const isExpired = new Date(p.ngay_het_han) < new Date(new Date().setHours(0,0,0,0));
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <button 
                          onClick={() => setViewPromotion(p)}
                          className="hover:opacity-80 transition-opacity text-left"
                        >
                          {!p.ap_dung_cho_danh_muc ? (
                            <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">AUTO SALE</span>
                          ) : (
                            <span className="font-bold text-blue-600 underline underline-offset-2">{p.ma_code}</span>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 text-center">{p.giam_gia}%</td>
                      <td className="px-4 py-3 text-slate-600 text-xs font-medium">{p.giam_toi_da > 0 ? `${p.giam_toi_da.toLocaleString('vi-VN')} ₫` : 'Không giới hạn'}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {p.ngay_bat_dau && <div className="text-xs">Từ: {new Date(p.ngay_bat_dau).toLocaleDateString('vi-VN')}</div>}
                        <div className="text-xs font-medium">Đến: {new Date(p.ngay_het_han).toLocaleDateString('vi-VN')}</div>
                        {isExpired && <span className="inline-block mt-1 text-[10px] text-red-500 font-bold bg-red-50 px-1.5 py-0.5 rounded-full uppercase">Hết hạn</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-medium text-xs">
                        {p.dieu_kien_don_hang > 0 && <div>Đơn: {p.dieu_kien_don_hang.toLocaleString('vi-VN')}đ</div>}
                        {p.dieu_kien_san_pham > 0 && <div>SP: {p.dieu_kien_san_pham.toLocaleString('vi-VN')}đ</div>}
                        {!p.dieu_kien_don_hang && !p.dieu_kien_san_pham && <span className="text-slate-400">Không có</span>}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-600">
                        {p.ap_dung_cho_danh_muc ? (
                          <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs border border-blue-100">{p.ap_dung_cho_danh_muc}</span>
                        ) : (
                          <span className="px-2 py-1 rounded bg-slate-100 text-slate-500 text-xs">Tất cả</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleEdit(p)} className="px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded transition-colors mr-2">Sửa</button>
                        <button onClick={() => handleDelete(p.id, p.ma_code)} className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded transition-colors">Xóa</button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewPromotion && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <h2 className="text-lg font-bold text-slate-800">
                Chi tiết Khuyến mãi
              </h2>
              <button 
                onClick={() => setViewPromotion(null)}
                className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex items-start gap-4 border-b border-slate-100 pb-6 mb-6">
                <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 overflow-hidden text-slate-400 text-xs font-medium">
                  {viewPromotion.hinh_anh_url ? (
                    <img src={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${viewPromotion.hinh_anh_url}`} alt="" className="w-full h-full object-cover" />
                  ) : (
                    "Không có ảnh"
                  )}
                </div>
                <div className="flex-1 flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3 mb-1">
                      {!viewPromotion.ap_dung_cho_danh_muc ? 'Chương trình AUTO SALE' : `Mã CODE: ${viewPromotion.ma_code}`}
                      {new Date(viewPromotion.ngay_het_han) < new Date(new Date().setHours(0,0,0,0)) ? (
                        <span className="text-red-600 font-bold bg-red-50 px-2.5 py-0.5 rounded text-xs border border-red-100 uppercase tracking-wide">Đã hết hạn</span>
                      ) : (
                        <span className="text-emerald-600 font-bold bg-emerald-50 px-2.5 py-0.5 rounded text-xs border border-emerald-100 uppercase tracking-wide">Đang hoạt động</span>
                      )}
                    </h3>
                    <p className="text-slate-600">Giảm <span className="font-bold text-blue-600 text-lg">{viewPromotion.giam_gia}%</span> {viewPromotion.giam_toi_da > 0 ? <span className="text-slate-500">(Tối đa {viewPromotion.giam_toi_da.toLocaleString('vi-VN')}đ)</span> : ''}</p>
                  </div>
                  <div className="flex flex-col md:items-end gap-2 shrink-0">
                    <div className="text-sm font-medium text-slate-600 whitespace-nowrap">
                      {viewPromotion.ngay_bat_dau ? new Date(viewPromotion.ngay_bat_dau).toLocaleDateString('vi-VN') : 'Không giới hạn'} 
                      {' - '} 
                      {new Date(viewPromotion.ngay_het_han).toLocaleDateString('vi-VN')}
                    </div>
                    <button 
                      onClick={() => {
                        const p = viewPromotion;
                        setViewPromotion(null);
                        handleEdit(p);
                      }} 
                      className="px-3 py-1.5 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors text-xs inline-flex items-center justify-center border border-blue-200"
                    >
                      Chỉnh sửa Khuyến mãi
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-y-6 gap-x-6 text-sm bg-slate-50 p-5 rounded-xl border border-slate-100 mb-6">
                <div>
                  <span className="block text-slate-500 mb-1.5 font-medium">Danh mục áp dụng</span>
                  <span className="font-bold text-slate-800">{viewPromotion.ap_dung_cho_danh_muc || 'Tất cả danh mục'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1.5 font-medium">Đơn hàng tối thiểu</span>
                  <span className="font-bold text-slate-800">{viewPromotion.dieu_kien_don_hang > 0 ? `${viewPromotion.dieu_kien_don_hang.toLocaleString('vi-VN')}đ` : 'Không yêu cầu'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1.5 font-medium">Sản phẩm tối thiểu</span>
                  <span className="font-bold text-slate-800">{viewPromotion.dieu_kien_san_pham > 0 ? `${viewPromotion.dieu_kien_san_pham.toLocaleString('vi-VN')}đ` : 'Không yêu cầu'}</span>
                </div>
                <div>
                  <span className="block text-slate-500 mb-1.5 font-medium">Số lượng giới hạn</span>
                  <span className="font-bold text-slate-800">{viewPromotion.so_luong > 0 ? viewPromotion.so_luong : 'Không giới hạn'}</span>
                </div>
              </div>

              {viewPromotion.noi_dung && (
                <div className="mb-6">
                  <span className="block text-slate-800 mb-3 font-bold text-lg">Nội dung chi tiết</span>
                  <div className="prose prose-sm max-w-none text-slate-700 bg-white p-6 rounded-xl border border-slate-200 shadow-sm" dangerouslySetInnerHTML={{ __html: viewPromotion.noi_dung }}>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
