import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../../config';
import AttributeSelector from './AttributeSelector'; // Note: Will need to adapt AttributeSelector

export default function ProductTypeManage() {
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' | 'product-types'

  const [productTypes, setProductTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);

  const [isAdding, setIsAdding] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');

  const fetchProductTypes = async () => {
    try {
      const res = await fetch(`${API_URL}/api/product-types`);
      if (res.ok) {
        const data = await res.json();
        setProductTypes(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchProductTypes();
  }, []);

  const handleAddType = async () => {
    if (!newTypeName.trim()) return alert('Vui lòng nhập tên');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/product-types`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ten: newTypeName })
      });
      if (res.ok) {
        fetchProductTypes();
        setIsAdding(false);
        setNewTypeName('');
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi thêm Loại sản phẩm');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteType = async (id, ten) => {
    if (!window.confirm(`Bạn có chắc muốn xoá Dòng sản phẩm "${ten}"? Các thuộc tính thuộc dòng này sẽ không bị xoá tự động.`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/product-types/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        if (selectedType?.id === id) setSelectedType(null);
        fetchProductTypes();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full -mt-2 md:-mt-4">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b border-slate-200 mb-6 gap-2">
        <div className="flex overflow-x-auto w-full md:w-auto">
          <button
            className={`whitespace-nowrap px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'categories' ? 'border-b-2 border-blue-600 text-[#1e3a8a]' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('categories')}
          >
            Quản lý Danh mục (Không gian)
          </button>
          <button
            className={`whitespace-nowrap px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'product-types' ? 'border-b-2 border-blue-600 text-[#1e3a8a]' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('product-types')}
          >
            Dòng sản phẩm & Thuộc tính
          </button>
        </div>
        
        <div className="pb-2 pl-2">
          <Link 
            to="/admin/products"
            className="flex items-center justify-center px-4 py-2.5 text-sm font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-[#1e3a8a] rounded-lg transition-colors shadow-sm"
          >
            Sản phẩm
          </Link>
        </div>
      </div>

      {activeTab === 'categories' && <CategoryManager />}

      {activeTab === 'product-types' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left Column: Product Types */}
          <div className="md:col-span-1 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-[calc(100vh-190px)]">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <h3 className="font-bold text-slate-700">Dòng sản phẩm</h3>
              <button onClick={() => setIsAdding(true)} className="text-[#1e3a8a] font-bold text-sm hover:bg-blue-50 px-2 py-1 rounded transition-colors">+ Thêm</button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {isAdding && (
                <div className="p-2 mb-2 bg-blue-50 border border-blue-100 rounded-lg flex flex-col gap-2">
                  <input
                    type="text"
                    value={newTypeName}
                    onChange={e => setNewTypeName(e.target.value)}
                    placeholder="Ví dụ: Sofa"
                    className="w-full text-sm border-slate-300 rounded-md px-2 py-1.5 focus:border-blue-500 outline-none"
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => setIsAdding(false)} className="text-xs text-slate-500 hover:text-slate-700">Huỷ</button>
                    <button onClick={handleAddType} className="text-xs font-bold text-[#1e3a8a] hover:text-blue-800">Lưu</button>
                  </div>
                </div>
              )}

              <ul className="space-y-1">
                <li
                  onClick={() => setSelectedType(null)}
                  className={`px-3 py-2 rounded-lg cursor-pointer text-sm font-medium transition-colors ${!selectedType ? 'bg-[#1e3a8a] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                >
                  Tất cả (Dùng chung)
                </li>
                {productTypes.map(type => (
                  <li
                    key={type.id}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-2 rounded-lg cursor-pointer text-sm font-medium flex justify-between items-center group transition-colors ${selectedType?.id === type.id ? 'bg-[#1e3a8a] text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                  >
                    <span>{type.ten}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteType(type.id, type.ten); }}
                      className={`opacity-0 group-hover:opacity-100 px-1.5 py-0.5 rounded text-xs font-bold ${selectedType?.id === type.id ? 'text-white hover:bg-blue-700' : 'text-red-500 hover:bg-red-50'}`}
                    >
                      Xoá
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Attributes */}
          <div className="md:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-[calc(100vh-190px)]">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-700 flex items-center gap-2">
                Quản lý Thuộc tính cho:
                <span className="text-[#1e3a8a] bg-blue-100 px-3 py-1 rounded-full text-sm">
                  {selectedType ? selectedType.ten : 'Tất cả (Dùng chung)'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Những thuộc tính tạo ở đây sẽ chỉ được gợi ý khi đăng sản phẩm thuộc dòng <b>{selectedType ? selectedType.ten : 'Tất cả'}</b>.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <AttributeManager loai="kich_thuoc" label="Kích thước" danh_muc_ten={selectedType ? selectedType.ten : null} />
                <AttributeManager loai="mau_sac" label="Màu sắc" danh_muc_ten={selectedType ? selectedType.ten : null} />
                <div className="md:col-span-2">
                  <AttributeManager loai="chat_lieu" label="Chất liệu" danh_muc_ten={selectedType ? selectedType.ten : null} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Category Manager Component
function CategoryManager() {
  const [categories, setCategories] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState('');

  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState('');

  const handleUploadImage = async (file, setter) => {
    if (!file) return;
    const uploadData = new FormData();
    uploadData.append('file', file);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: uploadData
      });
      if (res.ok) {
        const data = await res.json();
        setter(data.url);
      } else {
        alert('Lỗi upload ảnh');
      }
    } catch (e) {
      console.error(e);
      alert('Lỗi upload ảnh');
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/api/categories`);
      if (res.ok) setCategories(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return alert('Vui lòng nhập tên danh mục');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ten: newName.trim(), hinh_anh_url: newImage.trim() })
      });
      if (res.ok) {
        fetchCategories();
        setIsAdding(false);
        setNewName('');
        setNewImage('');
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi thêm danh mục');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdate = async () => {
    if (!editName.trim()) return alert('Vui lòng nhập tên danh mục');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/categories/${editId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ten: editName.trim(), hinh_anh_url: editImage.trim() })
      });
      if (res.ok) {
        fetchCategories();
        setEditId(null);
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi cập nhật danh mục');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id, ten) => {
    if (!window.confirm(`Bạn có chắc muốn xoá danh mục "${ten}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) fetchCategories();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm max-w-3xl">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-slate-700">Danh mục Sản phẩm</h3>
          <p className="text-xs text-slate-500 mt-1">Quản lý các không gian hoặc mục đích sử dụng (VD: Phòng khách, Phòng ngủ...)</p>
        </div>
        <button onClick={() => setIsAdding(!isAdding)} className="bg-[#1e3a8a] text-white font-bold text-sm hover:bg-blue-800 px-4 py-2 rounded-lg transition-colors">
          {isAdding ? 'Huỷ thêm' : '+ Thêm danh mục'}
        </button>
      </div>

      <div className="p-6">
        {isAdding && (
          <div className="mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Tên danh mục</label>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Ví dụ: Phòng khách"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">Ảnh / Icon (URL hoặc Tải lên)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newImage}
                  onChange={e => setNewImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <label className="bg-slate-200 text-slate-700 px-3 py-2 rounded-lg cursor-pointer hover:bg-slate-300 flex items-center justify-center whitespace-nowrap text-sm font-medium">
                  <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                  Tải ảnh
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUploadImage(e.target.files[0], setNewImage)} />
                </label>
              </div>
            </div>
            <button onClick={handleAdd} className="bg-[#1e3a8a] text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-800 h-[42px] w-full md:w-auto mt-4 md:mt-0">
              Lưu danh mục
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className="group border border-slate-200 rounded-xl p-4 flex flex-col hover:border-blue-300 hover:shadow-md transition-all bg-white relative">
              {editId === cat.id ? (
                <div className="flex flex-col gap-3 w-full">
                  <input
                    type="text"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                    placeholder="Tên danh mục"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editImage}
                      onChange={e => setEditImage(e.target.value)}
                      className="w-full px-2 py-1 text-sm border border-slate-300 rounded focus:ring-1 focus:ring-blue-500"
                      placeholder="Link Ảnh / Icon"
                    />
                    <label className="bg-slate-200 text-slate-700 px-2 py-1 rounded cursor-pointer hover:bg-slate-300 flex items-center justify-center whitespace-nowrap text-xs font-medium">
                      <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                      Tải lên
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleUploadImage(e.target.files[0], setEditImage)} />
                    </label>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setEditId(null)} className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium">Hủy</button>
                    <button onClick={handleUpdate} className="px-3 py-1 text-xs bg-[#1e3a8a] hover:bg-blue-800 text-white rounded-lg font-medium">Lưu</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start w-full">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-100">
                        {cat.hinh_anh_url ? (
                          <img src={cat.hinh_anh_url.startsWith('http') ? cat.hinh_anh_url : `${API_URL}${cat.hinh_anh_url}`} alt={cat.ten} className="w-full h-full object-cover" />
                        ) : (
                          <svg className="w-6 h-6 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        )}
                      </div>
                      <span className="font-bold text-slate-800 text-base">{cat.ten}</span>
                    </div>
                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                      <button
                        onClick={() => { setEditId(cat.id); setEditName(cat.ten); setEditImage(cat.hinh_anh_url || ''); }}
                        className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg transition-all"
                        title="Sửa danh mục"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id, cat.ten)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                        title="Xoá danh mục"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
          {categories.length === 0 && !isAdding && (
            <div className="col-span-full py-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Chưa có danh mục nào. Hãy thêm danh mục đầu tiên!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Mini component specifically for managing attributes inside this page
function AttributeManager({ loai, label, danh_muc_ten }) {
  const [options, setOptions] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTen, setNewTen] = useState('');
  const [newGiaTri, setNewGiaTri] = useState('');
  
  const [editId, setEditId] = useState(null);
  const [editTen, setEditTen] = useState('');
  const [editGiaTri, setEditGiaTri] = useState('');

  const fetchAttributes = async () => {
    try {
      const url = new URL(`${API_URL}/api/attributes`);
      url.searchParams.append('loai', loai);
      if (danh_muc_ten) {
        url.searchParams.append('loai_sp_ten', danh_muc_ten);
      }
      const res = await fetch(url);
      if (res.ok) {
        let data = await res.json();
        // Filter out items that don't match EXACTLY if danh_muc_ten is provided
        // Since API returns both specific AND global (IS NULL). 
        // For management, we only want to manage exactly what belongs to this context.
        if (danh_muc_ten) {
          data = data.filter(d => d.loai_sp_ten === danh_muc_ten);
        } else {
          data = data.filter(d => !d.loai_sp_ten); // Only global ones
        }
        setOptions(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchAttributes();
  }, [loai, danh_muc_ten]);

  const handleAdd = async () => {
    if (!newTen.trim()) return alert('Vui lòng nhập tên');
    try {
      const token = localStorage.getItem('token');
      const payload = { loai, ten: newTen, gia_tri: newGiaTri };
      if (danh_muc_ten) payload.loai_sp_ten = danh_muc_ten;

      const res = await fetch(`${API_URL}/api/attributes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchAttributes();
        setIsAdding(false);
        setNewTen('');
        setNewGiaTri('');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdate = async () => {
    if (!editTen.trim()) return alert('Vui lòng nhập tên');
    try {
      const token = localStorage.getItem('token');
      const payload = { loai, ten: editTen, gia_tri: editGiaTri };
      if (danh_muc_ten) payload.loai_sp_ten = danh_muc_ten;

      const res = await fetch(`${API_URL}/api/attributes/${editId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchAttributes();
        setEditId(null);
      } else {
        const err = await res.json();
        alert(err.message || 'Lỗi cập nhật');
      }
    } catch (e) {
      console.error(e);
      alert('Lỗi cập nhật');
    }
  };

  const handleDelete = async (id, ten) => {
    if (!window.confirm(`Xoá thuộc tính "${ten}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/attributes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAttributes();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4 border border-slate-200 rounded-xl bg-white shadow-sm">
      <div className="flex justify-between items-center border-b border-slate-100 pb-2">
        <h4 className="font-bold text-slate-800 flex items-center gap-2">
          {label}
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{options.length}</span>
        </h4>
        <button onClick={() => setIsAdding(!isAdding)} className="text-sm font-bold text-[#1e3a8a] hover:text-blue-800 transition-colors">
          {isAdding ? 'Huỷ' : '+ Thêm'}
        </button>
      </div>

      {isAdding && (
        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 grid grid-cols-2 gap-2">
          <input
            type="text"
            value={newTen}
            onChange={e => setNewTen(e.target.value)}
            placeholder="Tên (VD: Size L)"
            className="col-span-2 md:col-span-1 text-sm border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
          />
          <input
            type="text"
            value={newGiaTri}
            onChange={e => setNewGiaTri(e.target.value)}
            placeholder="Giá trị (tuỳ chọn)"
            className="col-span-2 md:col-span-1 text-sm border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
          />
          <button onClick={handleAdd} className="col-span-2 bg-[#1e3a8a] text-white font-bold py-1.5 rounded hover:bg-blue-800 transition-colors">
            Lưu
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {options.length === 0 && !isAdding && (
          <div className="text-sm text-slate-400 italic text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            Chưa có dữ liệu nào
          </div>
        )}
        {options.map(opt => (
          editId === opt.id ? (
            <div key={opt.id} className="flex flex-col gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={editTen}
                  onChange={e => setEditTen(e.target.value)}
                  className="col-span-2 md:col-span-1 text-sm border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                  placeholder="Tên"
                  autoFocus
                />
                <input
                  type="text"
                  value={editGiaTri}
                  onChange={e => setEditGiaTri(e.target.value)}
                  className="col-span-2 md:col-span-1 text-sm border-slate-300 rounded px-2 py-1.5 focus:border-blue-500 outline-none"
                  placeholder="Giá trị (tuỳ chọn)"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setEditId(null)} className="px-3 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-medium transition-colors">Hủy</button>
                <button onClick={handleUpdate} className="px-3 py-1 text-xs bg-[#1e3a8a] text-white hover:bg-blue-800 rounded font-bold transition-colors">Lưu</button>
              </div>
            </div>
          ) : (
            <div key={opt.id} className="flex justify-between items-center group bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-lg border border-slate-100 transition-colors">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-700">{opt.ten}</span>
                {opt.gia_tri && <span className="text-xs text-slate-500">({opt.gia_tri})</span>}
              </div>
              <div className="flex opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                <button
                  onClick={() => { setEditId(opt.id); setEditTen(opt.ten); setEditGiaTri(opt.gia_tri || ''); }}
                  className="text-blue-500 hover:text-blue-700 p-1 bg-white hover:bg-blue-50 rounded shadow-sm"
                  title="Sửa dữ liệu này"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                </button>
                <button
                  onClick={() => handleDelete(opt.id, opt.ten)}
                  className="text-red-500 hover:text-red-700 p-1 bg-white hover:bg-red-50 rounded shadow-sm"
                  title="Xoá dữ liệu này"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
}
