import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { token } = useAuth();
  
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    ten: '',
    gia: '',
    danh_muc: 'Phòng khách',
    hinh_anh_url: '',
    has_3d: false,
    ton_kho: 10,
    mo_ta: '',
    mo_hinh_url: '',
    ios_mo_hinh_url: ''
  });

  useEffect(() => {
    if (isEdit) {
      const fetchProduct = async () => {
        try {
          const res = await fetch(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
          if (res.ok) {
            const data = await res.json();
            setFormData({
              ten: data.ten,
              gia: data.gia,
              danh_muc: data.danh_muc,
              hinh_anh_url: data.hinh_anh_url || '',
              ton_kho: data.ton_kho !== undefined ? data.ton_kho : 10,
              has_3d: data.has_3d === 1,
              mo_ta: data.mo_ta || '',
              mo_hinh_url: data.mo_hinh_url || '',
              ios_mo_hinh_url: data.ios_mo_hinh_url || ''
            });
          } else {
            alert('Không tìm thấy sản phẩm');
            navigate('/admin/products');
          }
        } catch (error) {
          console.error('Lỗi khi tải chi tiết:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = async (e, targetField) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('file', file);

    setUploading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Không set Content-Type, trình duyệt tự xử lý boundary cho FormData
        },
        body: data
      });

      if (res.ok) {
        const result = await res.json();
        // Cập nhật URL vào formData (thêm VITE_API_URL để tạo URL đầy đủ nếu cần, nhưng tốt nhất cứ lưu path relative)
        setFormData(prev => ({
          ...prev,
          [targetField]: `${import.meta.env.VITE_API_URL}${result.url}`
        }));
        alert('Tải file thành công!');
      } else {
        const err = await res.json();
        alert(`Lỗi upload: ${err.message}`);
      }
    } catch (error) {
      console.error('Upload failed', error);
      alert('Lỗi khi tải file lên máy chủ');
    } finally {
      setUploading(false);
      e.target.value = null; // Reset input file
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const url = isEdit ? `${import.meta.env.VITE_API_URL}/api/products/${id}` : `${import.meta.env.VITE_API_URL}/api/products`;
      const method = isEdit ? 'PUT' : 'POST';
      
      const payload = {
        ...formData,
        gia: parseInt(formData.gia, 10)
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert(isEdit ? 'Cập nhật thành công!' : 'Thêm mới thành công!');
        navigate('/admin/products');
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
      }
    } catch (error) {
      console.error('Lỗi khi lưu:', error);
      alert('Đã xảy ra lỗi hệ thống');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">Đang tải...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/admin/products" className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors text-slate-700">
          ⬅️
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">
          {isEdit ? 'Sửa thông tin Sản phẩm' : 'Thêm Sản phẩm mới'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Giá bán (VNĐ) *</label>
            <input 
              required
              type="number" 
              name="gia"
              value={formData.gia}
              onChange={handleChange}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              placeholder="VD: 15000000"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Tồn kho *</label>
            <input 
              required
              type="number" 
              name="ton_kho"
              value={formData.ton_kho}
              onChange={handleChange}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
              placeholder="VD: 10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Danh mục</label>
            <select 
              name="danh_muc"
              value={formData.danh_muc}
              onChange={handleChange}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="Phòng khách">Phòng khách</option>
              <option value="Phòng ngủ">Phòng ngủ</option>
              <option value="Phòng ăn">Phòng ăn</option>
              <option value="Phòng làm việc">Phòng làm việc</option>
              <option value="Ngoài trời">Ngoài trời</option>
              <option value="Khác">Khác</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">Hình ảnh sản phẩm</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                name="hinh_anh_url"
                value={formData.hinh_anh_url}
                onChange={handleChange}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 flex-1"
                placeholder="URL hình ảnh"
              />
              <label className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap">
                {uploading ? '⏳...' : 'Tải ảnh'}
                <input 
                  type="file" 
                  accept="image/*"
                  className="hidden" 
                  onChange={(e) => handleFileUpload(e, 'hinh_anh_url')} 
                  disabled={uploading}
                />
              </label>
            </div>
            {formData.hinh_anh_url && (
              <img src={formData.hinh_anh_url} alt="Preview" className="h-20 w-20 object-cover mt-2 rounded border" />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-slate-700">Mô tả chi tiết</label>
          <textarea 
            name="mo_ta"
            value={formData.mo_ta}
            onChange={handleChange}
            rows={4}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
            placeholder="Mô tả về chất liệu, kích thước, xuất xứ..."
          />
        </div>

        <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <input 
              type="checkbox" 
              id="has_3d"
              name="has_3d"
              checked={formData.has_3d}
              onChange={handleChange}
              className="w-5 h-5 text-blue-800 bg-white border-blue-300 rounded focus:ring-blue-800"
            />
            <label htmlFor="has_3d" className="text-base font-bold text-blue-900 select-none cursor-pointer">
              Hỗ trợ Mô hình 3D / Thực tế ảo (AR)
            </label>
          </div>

          {formData.has_3d && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-8 pt-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">File Mô hình 3D (Web/Android - .glb)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    name="mo_hinh_url"
                    value={formData.mo_hinh_url}
                    onChange={handleChange}
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 flex-1 text-sm"
                    placeholder="URL file .glb"
                  />
                  <label className="bg-blue-100 hover:bg-blue-200 border border-blue-200 text-blue-900 px-3 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap">
                    Tải .glb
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
                <label className="text-sm font-medium text-slate-700">File AR cho iOS (.usdz)</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    name="ios_mo_hinh_url"
                    value={formData.ios_mo_hinh_url}
                    onChange={handleChange}
                    className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900 flex-1 text-sm"
                    placeholder="URL file .usdz"
                  />
                  <label className="bg-blue-100 hover:bg-blue-200 border border-blue-200 text-blue-900 px-3 py-2 rounded-lg cursor-pointer text-sm font-medium transition whitespace-nowrap">
                    Tải .usdz
                    <input 
                      type="file" 
                      accept=".usdz"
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

        <div className="pt-4 mt-2 border-t border-slate-100 flex justify-end gap-3">
          <Link to="/admin/products" className="px-6 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition">
            Hủy bỏ
          </Link>
          <button 
            type="submit"
            disabled={saving || uploading}
            className="bg-slate-900 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-slate-800 transition disabled:opacity-50"
          >
            💾
            {saving ? 'Đang lưu...' : 'Lưu Sản phẩm'}
          </button>
        </div>

      </form>
    </div>
  );
}
