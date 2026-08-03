import { API_URL } from '../../config';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/hooks/useAuth';
import PriceHistoryModal from './PriceHistoryModal';
import AttributeSelector from './AttributeSelector';
import StockHistoryModal from './StockHistoryModal';
import AddStockModal from './AddStockModal';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';


export default function ProductForm({ isOpen, onClose, productId, onSuccess }) {
  const id = productId;
  const isEdit = Boolean(id);
  const { token } = useAuth();
  
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isStockHistoryOpen, setIsStockHistoryOpen] = useState(false);
  const [addStockData, setAddStockData] = useState(null); // { isOpen, index, phanLoai, label }
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [isDragOverDropZone, setIsDragOverDropZone] = useState(false);
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false);
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [categories, setCategories] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);
  
  const showToast = (msg, isError = false) => {
    setToastMsg({ msg, isError });
    setTimeout(() => setToastMsg(null), 3000);
  };
  
  const [formData, setFormData] = useState({
    ten: '',
    gia_nhap: '',
    gia: '',
    danh_muc: '',
    loai_san_pham: '',
    hinh_anh_url: '',
    ds_hinh_anh: [],
    has_3d: false,
    ton_kho: 0,
    ton_kho_hien_tai: 0,
    nhap_them_ton_kho: '',
    mo_ta: '',
    mo_hinh_url: '',
    ios_mo_hinh_url: '',
    ds_kich_thuoc: [],
    ds_mau_sac: [],
    ds_chat_lieu: [],
    ds_phan_loai: []
  });

  const quillRef = useRef(null);
  const quillInstance = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resCat, resType] = await Promise.all([
          fetch(`${API_URL}/api/categories`),
          fetch(`${API_URL}/api/product-types`)
        ]);
        if (resCat.ok) {
          const dataCat = await resCat.json();
          setCategories(dataCat.map(d => d.ten));
        }
        if (resType.ok) {
          const dataType = await resType.json();
          setProductTypes(dataType.map(d => d.ten));
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (isEdit) {
      const fetchProduct = async () => {
        try {
          const res = await fetch(`${API_URL}/api/products/${id}`);
          if (res.ok) {
            const data = await res.json();
            setFormData({
              ten: data.ten,
              gia_nhap: data.gia_nhap !== undefined ? data.gia_nhap : '',
              gia: data.gia,
              danh_muc: data.danh_muc || '',
              loai_san_pham: data.loai_san_pham || '',
              hinh_anh_url: data.hinh_anh_url || '',
              ton_kho: data.ton_kho !== undefined ? data.ton_kho : 0,
              ton_kho_hien_tai: data.ton_kho !== undefined ? data.ton_kho : 0,
              nhap_them_ton_kho: '',
              has_3d: data.has_3d === 1,
              mo_ta: data.mo_ta || '',
              mo_hinh_url: data.mo_hinh_url || '',
              ios_mo_hinh_url: data.ios_mo_hinh_url || '',
              ds_hinh_anh: data.ds_hinh_anh || [],
              ds_phan_loai: data.ds_phan_loai || []
            });
          } else {
            alert('Không tìm thấy sản phẩm');
            onClose();
          }
        } catch (error) {
          console.error('Lỗi khi tải chi tiết:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEdit, onClose, isOpen]);

  // Init Quill Modal
  useEffect(() => {
    if (showEditorModal && quillRef.current && !quillInstance.current) {
      const imageHandler = () => {
        let cursorPosition = 0;
        if (quillInstance.current) {
          const range = quillInstance.current.getSelection();
          cursorPosition = range ? range.index : quillInstance.current.getLength();
        }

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
              quillInstance.current.insertEmbed(cursorPosition, 'image', `${API_URL}${data.url}`);
              quillInstance.current.setSelection(cursorPosition + 1);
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
        placeholder: 'Nhập nội dung mô tả chi tiết...',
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
        setFormData(prev => ({ ...prev, mo_ta: quillInstance.current.root.innerHTML }));
      });
    }

    if (showEditorModal && quillInstance.current && formData.mo_ta !== quillInstance.current.root.innerHTML) {
      const displayContent = formData.mo_ta ? formData.mo_ta.replace(/src="\/uploads\//g, `src="${API_URL}/uploads/`) : '';
      if (displayContent !== quillInstance.current.root.innerHTML) {
        quillInstance.current.root.innerHTML = displayContent;
      }
    }

    if (!showEditorModal) {
      quillInstance.current = null;
    }
  }, [showEditorModal, token, formData.mo_ta]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const allImages = [formData.hinh_anh_url, ...(formData.ds_hinh_anh || [])].filter(Boolean);

  const updateImages = (newImages) => {
    setFormData(prev => ({
      ...prev,
      hinh_anh_url: newImages[0] || '',
      ds_hinh_anh: newImages.slice(1)
    }));
  };

  const handleFileUpload = async (e, targetField) => {
    // Lấy files từ Drag & Drop hoặc input
    const files = e.dataTransfer ? e.dataTransfer.files : e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const data = new FormData();
        data.append('file', file);
        
        const res = await fetch(`${API_URL}/api/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: data
        });
        
        if (res.ok) {
          const result = await res.json();
          return `${API_URL}${result.url}`;
        }
        return null;
      });

      const results = await Promise.all(uploadPromises);
      const validUrls = results.filter(url => url !== null);
      
      if (validUrls.length > 0) {
        if (targetField === 'hinh_anh_url' || targetField === 'ds_hinh_anh') {
          updateImages([...allImages, ...validUrls]);
        } else {
          setFormData(prev => ({
            ...prev,
            [targetField]: validUrls[0]
          }));
        }
      }
      
    } catch (error) {
      console.error('Upload failed', error);
      alert('Lỗi khi tải file lên máy chủ');
    } finally {
      setUploading(false);
      if (e.target && e.target.value !== undefined) {
        e.target.value = null;
      }
    }
  };

  const handleRemoveImage = (index) => {
    const newImages = allImages.filter((_, i) => i !== index);
    updateImages(newImages);
  };

  const handleDragStart = (index) => {
    setDraggedItemIndex(index);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Nếu người dùng kéo file từ máy tính vào thẻ ảnh
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e, 'hinh_anh_url');
      return;
    }

    if (draggedItemIndex === null || draggedItemIndex === targetIndex) return;

    const newImages = [...allImages];
    const draggedItem = newImages[draggedItemIndex];
    newImages.splice(draggedItemIndex, 1);
    newImages.splice(targetIndex, 0, draggedItem);
    
    updateImages(newImages);
    setDraggedItemIndex(null);
  };

  const handleDropZoneDragOver = (e) => {
    e.preventDefault();
    setIsDragOverDropZone(true);
  };

  const handleDropZoneDragLeave = (e) => {
    e.preventDefault();
    setIsDragOverDropZone(false);
  };

  const handleDropZoneDrop = (e) => {
    e.preventDefault();
    setIsDragOverDropZone(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e, 'hinh_anh_url');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const url = isEdit ? `${API_URL}/api/products/${id}` : `${API_URL}/api/products`;
      const method = isEdit ? 'PUT' : 'POST';
      
      let baseGia = 0;
      let baseGiaNhap = 0;
      let baseTonKho = 0;
      
      if (formData.ds_phan_loai && formData.ds_phan_loai.length > 0) {
        baseGia = formData.ds_phan_loai[0].gia || 0;
        baseGiaNhap = formData.ds_phan_loai[0].gia_nhap || 0;
        baseTonKho = formData.ds_phan_loai.reduce((sum, item) => sum + parseInt(item.ton_kho || 0, 10), 0);
      } else {
        baseGia = formData.gia || 0;
        baseGiaNhap = formData.gia_nhap || 0;
        baseTonKho = formData.ton_kho || 0;
      }

      const payload = {
        ...formData,
        mo_ta: formData.mo_ta ? formData.mo_ta.replace(new RegExp(API_URL, 'g'), '') : '',
        gia: parseInt(baseGia, 10),
        gia_nhap: parseInt(baseGiaNhap, 10),
        ton_kho: parseInt(baseTonKho, 10)
      };
      
      if (isEdit && formData.nhap_them_ton_kho) {
        payload.nhap_them_ton_kho = parseInt(formData.nhap_them_ton_kho, 10);
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        showToast(isEdit ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
        if (onSuccess) onSuccess();
        if (!isEdit) {
          setTimeout(() => onClose(), 1000);
        } else {
          // Cập nhật lại số tồn kho hiển thị
          if (payload.nhap_them_ton_kho) {
             setFormData(prev => ({
                ...prev,
                ton_kho_hien_tai: (prev.ton_kho_hien_tai || 0) + payload.nhap_them_ton_kho,
                nhap_them_ton_kho: ''
             }));
          }
        }
      } else {
        const err = await res.json();
        showToast(`Lỗi: ${err.message}`, true);
      }
    } catch (error) {
      console.error('Lỗi khi lưu:', error);
      showToast('Đã xảy ra lỗi hệ thống', true);
    } finally {
      setSaving(false);
    }
  };

  const handleAddStock = (index, phanLoai) => {
    if (!isEdit || !id) return;
    
    const label = [
      ...(Array.isArray(phanLoai.kich_thuoc) ? phanLoai.kich_thuoc.map(k => k.ten || k) : []),
      ...(Array.isArray(phanLoai.mau_sac) ? phanLoai.mau_sac.map(m => m.ten || m) : []),
      ...(Array.isArray(phanLoai.chat_lieu) ? phanLoai.chat_lieu.map(c => c.ten || c) : [])
    ].join(' - ');

    setAddStockData({ isOpen: true, index, phanLoai, label });
  };

  const handleSaveStock = async (qty, giaNhap) => {
    if (!addStockData) return;
    const { index, label } = addStockData;
    
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/products/${id}/add-stock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ phan_loai_ten: label, so_luong: qty, gia_nhap: giaNhap })
      });

      if (res.ok) {
        setFormData(p => {
          const next = [...(p.ds_phan_loai || [])];
          if (next[index]) {
            next[index].ton_kho = (parseInt(next[index].ton_kho || 0, 10)) + qty;
          }
          return { ...p, ds_phan_loai: next };
        });
        showToast(`Đã thêm thành công ${qty} sản phẩm vào tồn kho!`);
        setAddStockData(null);
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi hệ thống khi thêm tồn kho");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  if (loading) return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center justify-center">
        <span className="text-slate-500 font-medium">Đang tải dữ liệu...</span>
      </div>
    </div>,
    document.body
  );

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden relative">
        {/* Custom Toast */}
        {toastMsg && (
          <div className={`absolute top-6 right-6 z-[9999] px-6 py-3 rounded-lg shadow-lg text-sm font-bold text-white flex items-center gap-2 transform transition-all duration-300 ${toastMsg.isError ? 'bg-red-500' : 'bg-emerald-500'}`}>
            {toastMsg.isError ? '❌' : '✅'} {toastMsg.msg}
          </div>
        )}

        {/* Header Modal */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-slate-50 flex-none">
          <div>
            <h1 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-wide">
              {isEdit ? 'Sửa thông tin Sản phẩm' : 'Thêm Sản phẩm mới'}
            </h1>
            {isEdit && <p className="text-sm text-slate-500 mt-1">Mã SP: <span className="font-mono text-slate-700">{id}</span></p>}
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm transition-colors hover:bg-slate-100 border border-slate-200" 
            title="Đóng"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Form Body - cuộn được */}
        <div className="overflow-y-auto flex-1 p-6 bg-slate-50/50">
          <form id="productForm" onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-5xl mx-auto">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* CỘT TRÁI: THÔNG TIN CƠ BẢN */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">Tên sản phẩm *</label>
              <input 
                required
                type="text" 
                name="ten"
                value={formData.ten}
                onChange={handleChange}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                placeholder="VD: Sofa Milano"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">Danh mục (Không gian)</label>
                <select 
                  name="danh_muc"
                  value={formData.danh_muc}
                  onChange={handleChange}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">-- Không phân loại --</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">Dòng / Loại SP</label>
                  <a href="/admin/product-types" target="_blank" rel="noreferrer" className="text-xs text-[#1e3a8a] hover:underline">
                    Quản lý Danh mục SP
                  </a>
                </div>
                <select 
                  name="loai_san_pham"
                  value={formData.loai_san_pham}
                  onChange={handleChange}
                  className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">-- Không phân loại (Tất cả) --</option>
                  {productTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* MÔ TẢ CHI TIẾT & 3D NẰM DƯỚI DANH MỤC */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setShowEditorModal(true)}
                className="flex-1 bg-[#1e3a8a] text-white hover:opacity-90 border border-[#1e3a8a] px-4 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 shadow-sm text-sm"
              >
                Mô tả chi tiết
              </button>
              
              <label className={`flex-1 border px-4 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm select-none text-sm ${formData.has_3d ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>
                <input 
                  type="checkbox" 
                  name="has_3d"
                  checked={formData.has_3d}
                  onChange={handleChange}
                  className="hidden"
                />
                Hỗ trợ 3D / AR
              </label>
            </div>

            {formData.has_3d && (
              <div className="grid grid-cols-1 gap-4 p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-slate-700">File Mô hình 3D (Web/Android - .glb)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      name="mo_hinh_url"
                      value={formData.mo_hinh_url}
                      onChange={handleChange}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 flex-1 text-sm bg-white"
                      placeholder="URL file .glb"
                    />
                    <label className="bg-white hover:bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap">
                      Tải lên
                      <input 
                        type="file" 
                        accept=".glb"
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, 'mo_hinh_url')} 
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-slate-700">File AR cho iOS (.usdz, .reality)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      name="ios_mo_hinh_url"
                      value={formData.ios_mo_hinh_url}
                      onChange={handleChange}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 flex-1 text-sm bg-white"
                      placeholder="URL file .usdz hoặc .reality"
                    />
                    <label className="bg-white hover:bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap">
                      Tải lên
                      <input 
                        type="file" 
                        accept=".usdz,.reality"
                        className="hidden" 
                        onChange={(e) => handleFileUpload(e, 'ios_mo_hinh_url')} 
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CỘT PHẢI: HÌNH ẢNH */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center mb-2">
              <div>
                <label className="text-base font-bold text-slate-900 block">Hình ảnh sản phẩm</label>
                <p className="text-sm text-slate-500">Kéo thả để đổi vị trí. Ảnh đầu là Ảnh Đại Diện.</p>
              </div>
              <label className="bg-[#1e3a8a] hover:opacity-90 text-white px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap shadow-sm flex items-center gap-2">
                {uploading ? 'Đang tải...' : 'Chọn ảnh'}
                <input 
                  type="file" 
                  accept="image/*"
                  multiple
                  className="hidden" 
                  onChange={(e) => handleFileUpload(e, 'hinh_anh_url')} 
                  disabled={uploading}
                />
              </label>
            </div>

            <div 
              className={`border-2 border-dashed rounded-xl p-4 flex-1 transition-all flex flex-col ${isDragOverDropZone ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' : 'border-slate-300 bg-slate-50'}`}
              onDragOver={handleDropZoneDragOver}
              onDragLeave={handleDropZoneDragLeave}
              onDrop={handleDropZoneDrop}
            >
              {allImages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 py-6 pointer-events-none">
                  <svg className="w-10 h-10 mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span className="text-sm font-medium">Kéo thả ảnh vào đây</span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {allImages.map((url, index) => (
                    <div 
                      key={`${url}-${index}`} 
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      className="relative group rounded-lg overflow-hidden border-2 border-slate-200 bg-white cursor-grab active:cursor-grabbing hover:border-blue-400 hover:shadow-md transition-all w-20 h-20"
                    >
                      <img src={url} alt={`Image ${index}`} className="w-full h-full object-cover pointer-events-none" />
                      
                      {index === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-[#1e3a8a]/90 text-white text-[9px] font-bold text-center py-1">
                          CHÍNH
                        </div>
                      )}
                      
                      <button 
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute top-0.5 right-0.5 bg-red-500/90 hover:bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs shadow-md"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PHÂN LOẠI THUỘC TÍNH SẢN PHẨM */}
        <div className="flex flex-col gap-4 pt-6 border-t border-slate-100 mt-2">
          <div className="flex justify-between items-center">
            <div>
              <label className="text-base font-bold text-slate-900 block">Phân loại, Cấu hình & Quản lý Giá / Tồn kho</label>
              <p className="text-sm text-slate-500">Thêm tùy chọn kích thước, màu sắc, chất liệu và điều chỉnh <strong className="text-slate-700">Giá bán, Giá nhập, Nhập hàng mới</strong> cho từng cấu hình tương ứng.</p>
            </div>
            <button 
              type="button"
              onClick={() => {
                setFormData(p => ({
                  ...p, 
                  ds_phan_loai: [...(p.ds_phan_loai || []), { id: Date.now().toString(), kich_thuoc: [], mau_sac: [], chat_lieu: [] }]
                }));
              }}
              className="bg-[#1e3a8a] hover:opacity-90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
            >
              + Thêm Cấu hình mới
            </button>
          </div>

          <div className="bg-blue-50 border border-blue-100 text-blue-800 p-4 rounded-xl text-sm leading-relaxed">
            <strong className="font-bold flex items-center gap-1.5">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> 
              Hướng dẫn thiết lập Giá khác nhau cho từng Chất liệu / Màu sắc:
            </strong>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>Hãy chọn nhiều Màu / Chất liệu vào cùng một khối Cấu hình <strong>chỉ khi chúng có CÙNG MỨC GIÁ và TỒN KHO.</strong></li>
              <li>Ví dụ: Nếu <strong>Chất liệu Gỗ</strong> có giá đắt hơn <strong>Chất liệu Đá</strong>, hãy bấm nút <strong className="bg-[#1e3a8a] text-white px-1.5 py-0.5 rounded text-xs mx-1">+ Thêm Cấu hình mới</strong> để tạo riêng 1 khối cấu hình cho Gỗ, nhập giá mới, và 1 khối cho Đá với giá khác!</li>
            </ul>
          </div>

          <div className="space-y-4">
            {(!formData.ds_phan_loai || formData.ds_phan_loai.length === 0) && (
              <div className="text-center p-8 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
                Sản phẩm chưa có phân loại kích thước nào.
              </div>
            )}
            
            {formData.ds_phan_loai?.map((phanLoai, index) => (
              <div key={phanLoai.id} className="relative p-5 bg-white border border-slate-200 rounded-xl shadow-sm group">
                <button 
                  type="button" 
                  onClick={() => {
                    setFormData(p => {
                      const next = [...(p.ds_phan_loai || [])];
                      next.splice(index, 1);
                      return { ...p, ds_phan_loai: next };
                    });
                  }}
                  className="absolute top-4 right-4 text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md transition"
                  title="Xoá Kích thước này"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>

                <h3 className="font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100 pr-10">
                  Cấu hình #{index + 1}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1 border-r border-slate-100 pr-4">
                    <AttributeSelector 
                      loai="kich_thuoc" 
                      label="Kích thước" 
                      loai_san_pham={formData.loai_san_pham}
                      selectedValues={phanLoai.kich_thuoc || []} 
                      onChange={v => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], kich_thuoc: v };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                    />
                  </div>
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AttributeSelector 
                      loai="mau_sac" 
                      label="Màu sắc" 
                      loai_san_pham={formData.loai_san_pham}
                      selectedValues={phanLoai.mau_sac || []} 
                      onChange={v => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], mau_sac: v };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                    />
                    <AttributeSelector 
                      loai="chat_lieu" 
                      label="Chất liệu" 
                      loai_san_pham={formData.loai_san_pham}
                      selectedValues={phanLoai.chat_lieu || []} 
                      onChange={v => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], chat_lieu: v };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100 mb-4">
                  <h4 className="text-sm font-bold text-[#1e3a8a] flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#1e3a8a] rounded-full"></span>
                    Điều chỉnh Giá & Nhập hàng (Tồn kho)
                  </h4>
                  {isEdit && (
                    <button 
                      type="button" 
                      onClick={() => setIsStockHistoryOpen(true)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg transition-colors border border-slate-200 uppercase tracking-wide"
                    >
                      Lịch sử nhập hàng
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Giá nhập (VNĐ)</label>
                    <input 
                      type="number" 
                      value={phanLoai.gia_nhap || ''}
                      onChange={e => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], gia_nhap: e.target.value };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      placeholder="VD: 10000000"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Giá bán (VNĐ) *</label>
                    <input 
                      required
                      type="number" 
                      value={phanLoai.gia || ''}
                      onChange={e => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], gia: e.target.value };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      placeholder="VD: 15000000"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700 flex justify-between items-center">
                      <span>Tồn kho *</span>
                      {isEdit && (
                        <button 
                          type="button" 
                          onClick={() => handleAddStock(index, phanLoai)} 
                          className="text-xs font-bold text-[#1e3a8a] bg-blue-50 px-2.5 py-1 rounded hover:bg-blue-100 transition-colors border border-blue-200"
                        >
                          + Nhập hàng
                        </button>
                      )}
                    </label>
                    <input 
                      required
                      type="number" 
                      value={phanLoai.ton_kho || ''}
                      onChange={e => {
                        setFormData(p => {
                          const next = [...p.ds_phan_loai];
                          next[index] = { ...next[index], ton_kho: e.target.value };
                          return { ...p, ds_phan_loai: next };
                        });
                      }}
                      className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
                      placeholder="VD: 10"
                    />
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>


        </form>
      </div>

      <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 flex-none shrink-0 rounded-b-2xl">
        <button 
          type="submit" 
          form="productForm"
          disabled={saving || loading}
          className={`px-8 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-xl shadow-md hover:opacity-90 hover:shadow-lg transition-all ${(saving || loading) ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {saving ? 'Đang lưu...' : (isEdit ? 'Lưu Thay đổi' : 'Tạo Sản phẩm')}
        </button>
      </div>

      {isEdit && (
        <PriceHistoryModal 
          isOpen={isPriceModalOpen} 
          onClose={() => setIsPriceModalOpen(false)} 
          product={{ 
            id, 
            ten: formData.ten,
            gia: parseInt(formData.gia, 10),
            gia_nhap: formData.gia_nhap ? parseInt(formData.gia_nhap, 10) : 0
          }}
          onSuccess={() => {
            // Trigger fetch data again if needed or notify user
          }}
        />
      )}

      {showEditorModal && createPortal(
        <div className="fixed inset-0 bg-slate-50 z-[99999] flex flex-col animate-in fade-in duration-200">
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm z-10">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-[#1e3a8a]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              Soạn thảo Chi tiết Sản phẩm
            </h2>
            <button 
              type="button" 
              onClick={() => setShowEditorModal(false)}
              className="px-8 py-2.5 bg-[#1e3a8a] hover:opacity-90 text-white font-bold rounded-xl transition-colors shadow-sm"
            >
              Lưu & Đóng
            </button>
          </div>
          <div className="flex-1 flex flex-col overflow-hidden items-center p-0 md:p-6 bg-slate-100">
            <div className="w-full max-w-5xl flex-1 bg-white flex flex-col shadow-xl border border-slate-300 md:rounded-t-lg overflow-hidden">
              <div ref={quillRef} className="flex-1 text-base overflow-hidden flex flex-col"></div>
            </div>
          </div>
        </div>,
        document.body
      )}


      <StockHistoryModal 
        isOpen={isStockHistoryOpen} 
        onClose={() => setIsStockHistoryOpen(false)} 
        productId={id}
        productName={formData.ten}
      />

      <AddStockModal
        isOpen={addStockData?.isOpen}
        onClose={() => setAddStockData(null)}
        optionName={addStockData?.label}
        onSave={handleSaveStock}
        isSaving={saving}
      />

      </div>
    </div>,
    document.body
  );
}
