import { API_URL } from '../../config';
import { useState, useEffect, useRef } from "react";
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

export default function PostForm({ isOpen, onClose, postId, onSuccess }) {
  const { token } = useAuth();
  const isEdit = Boolean(postId);
  
  const [isViewMode, setIsViewMode] = useState(isEdit);
  
  const [formData, setFormData] = useState({
    tieu_de: '',
    danh_muc: 'Blog',
    hinh_anh_url: '',
    tom_tat: '',
    ds_hinh_anh: [],
    noi_dung: ''
  });
  
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [draggedItemIndex, setDraggedItemIndex] = useState(null);
  const [isDragOverDropZone, setIsDragOverDropZone] = useState(false);
  
  const [showEditorModal, setShowEditorModal] = useState(false);
  const quillRef = useRef(null);
  const quillInstance = useRef(null);

  useEffect(() => {
    if (isOpen && isEdit) {
      setLoading(true);
      const fetchPost = async () => {
        try {
          const res = await fetch(`${API_URL}/api/posts/${postId}`);
          if (res.ok) {
            const data = await res.json();
            setFormData({
              tieu_de: data.tieu_de || '',
              danh_muc: data.danh_muc || 'Blog',
              hinh_anh_url: data.hinh_anh_url || '',
              tom_tat: data.tom_tat || '',
              ds_hinh_anh: data.ds_hinh_anh || [],
              noi_dung: data.noi_dung || ''
            });
          } else {
            alert('Không tìm thấy bài viết');
            onClose();
          }
        } catch (error) {
          console.error('Lỗi tải bài viết:', error);
          alert('Lỗi hệ thống');
        } finally {
          setLoading(false);
        }
      };
      fetchPost();
    } else {
      setLoading(false);
      setFormData({
        tieu_de: '',
        danh_muc: 'Blog',
        hinh_anh_url: '',
        tom_tat: '',
        ds_hinh_anh: [],
        noi_dung: ''
      });
    }
  }, [isOpen, postId, isEdit]);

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
    if (quillInstance.current) {
      quillInstance.current.enable(!isViewMode);
    }
  }, [isViewMode, showEditorModal]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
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
        setFormData(prev => ({ ...prev, hinh_anh_url: data.url }));
      } else {
        alert('Lỗi upload ảnh bìa');
      }
    } catch (error) {
      console.error('Lỗi khi upload:', error);
      alert('Lỗi kết nối upload');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.tieu_de || !formData.noi_dung) {
      alert("Vui lòng nhập đủ Tiêu đề và Nội dung bài viết");
      return;
    }

    setSaving(true);
    
    // Normalize image URLs before saving to DB
    const finalNoiDung = formData.noi_dung ? formData.noi_dung.replace(new RegExp(API_URL, 'g'), '') : '';
    
    try {
      const url = isEdit 
        ? `${API_URL}/api/posts/${postId}`
        : `${API_URL}/api/posts`;
        
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          noi_dung: finalNoiDung
        })
      });

      if (res.ok) {
        if (onSuccess) onSuccess();
        onClose();
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
      }
    } catch (error) {
      console.error('Lỗi khi lưu bài viết:', error);
      alert('Đã xảy ra lỗi hệ thống');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-[90vw] h-[90vh] flex flex-col overflow-hidden relative">
        <div className="flex items-center justify-between p-5 md:p-6 border-b border-slate-100 bg-slate-50 flex-none">
          <h2 className="text-2xl font-black text-[#1e3a8a] uppercase tracking-wide">
            {isEdit ? (isViewMode ? 'Chi tiết Bài viết' : 'Sửa Bài viết') : 'Thêm Bài viết mới'}
          </h2>
          <button onClick={onClose} className="p-1.5 bg-white hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-800 transition shadow-sm border border-slate-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          <div className="max-w-5xl mx-auto">
            {loading ? (
              <div className="text-slate-500 font-medium py-12 text-center">Đang tải dữ liệu bài viết...</div>
            ) : (
              <form id="post-form" onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-slate-700">Tiêu đề bài viết *</label>
                      <input 
                        type="text" 
                        name="tieu_de"
                        value={formData.tieu_de}
                        onChange={handleChange}
                        placeholder="Nhập tiêu đề thật hấp dẫn..."
                        className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        required
                        disabled={isViewMode}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-slate-700">Danh mục</label>
                      <select 
                        name="danh_muc"
                        value={formData.danh_muc}
                        onChange={handleChange}
                        className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isViewMode}
                      >
                        <option value="Blog">Blog / Tin tức</option>
                        <option value="Khuyến mãi">Khuyến mãi</option>
                        <option value="Chính sách">Chính sách</option>
                        <option value="Hướng dẫn">Hướng dẫn</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-slate-700">Mô tả ngắn (Tóm tắt) *</label>
                      <textarea 
                        name="tom_tat"
                        value={formData.tom_tat}
                        onChange={handleChange}
                        rows={3}
                        placeholder="Đoạn văn ngắn hiển thị bên ngoài thẻ bài viết..."
                        className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] text-sm disabled:opacity-50 disabled:cursor-not-allowed resize-none"
                        required
                        disabled={isViewMode}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Banner bài viết</label>
                    <div className="w-full aspect-[2/1] bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center overflow-hidden relative group cursor-pointer transition-colors hover:bg-slate-100 hover:border-slate-400">
                      {formData.hinh_anh_url ? (
                        <img 
                          src={formData.hinh_anh_url.startsWith('http') ? formData.hinh_anh_url : `${API_URL}${formData.hinh_anh_url}`} 
                          alt="Banner bài viết" 
                          className="w-full h-full object-cover group-hover:opacity-60 transition-opacity"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400 p-4 text-center">
                          <svg className="w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          <span className="text-xs font-medium uppercase tracking-widest">Tải Banner Lên</span>
                        </div>
                      )}
                      
                      {!isViewMode && (
                        <label className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10">
                          <div className="bg-[#1e3a8a] text-white p-3 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                          </div>
                          <input type="file" className="hidden" accept="image/*" onChange={handleCoverUpload} />
                        </label>
                      )}
                    </div>
                    
                    {!isViewMode && (
                      <div className="flex justify-center mt-3">
                        <label className="cursor-pointer px-4 py-2 bg-white border-2 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white rounded-lg text-sm font-bold transition-colors flex items-center gap-2 shadow-sm">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                          Tải Banner Lên
                          <input type="file" className="hidden" accept="image/*" onChange={handleCoverUpload} />
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2 mt-2">
                    <label className="text-sm font-medium text-slate-700">Nội dung chi tiết</label>
                    <button 
                      type="button" 
                      onClick={() => setShowEditorModal(true)}
                      className="w-full px-4 py-2.5 bg-[#1e3a8a] hover:bg-blue-800 text-white font-bold rounded-lg transition-colors shadow-sm text-sm"
                    >
                      Mở Trình Soạn Thảo
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
          {isViewMode ? (
            <button 
              type="button" 
              onClick={() => setIsViewMode(false)}
              className="px-8 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-xl shadow-md hover:bg-blue-800 transition-all uppercase text-sm tracking-wider"
            >
              Chỉnh sửa Bài viết
            </button>
          ) : (
            <button 
              type="submit" 
              form="post-form"
              disabled={saving || loading}
              className={`px-8 py-2.5 bg-[#1e3a8a] text-white font-bold rounded-xl shadow-md hover:bg-blue-800 transition-all uppercase text-sm tracking-wider ${(saving || loading) ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {saving ? 'Đang lưu...' : (isEdit ? 'Lưu Thay đổi' : 'Xuất bản Bài viết')}
            </button>
          )}
        </div>
      </div>

      {showEditorModal && createPortal(
        <div className="fixed inset-0 bg-slate-50 z-[99999] flex flex-col animate-in fade-in duration-200">
          <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm z-10">
            <h2 className="text-xl font-bold text-[#1e3a8a] flex items-center gap-2 uppercase tracking-wide">
              <svg className="w-6 h-6 text-[#1e3a8a]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              Soạn thảo Bài viết
            </h2>
            <button 
              type="button" 
              onClick={() => setShowEditorModal(false)}
              className="px-6 py-2.5 bg-[#1e3a8a] hover:bg-blue-800 text-white font-bold rounded-lg transition-colors shadow-sm flex items-center gap-2"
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

    </div>,
    document.body
  );
}
