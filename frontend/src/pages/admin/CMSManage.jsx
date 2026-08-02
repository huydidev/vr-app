import { API_URL } from '../../config';
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import PostForm from "./PostForm";

export default function CMSManage() {
  const [activeTab, setActiveTab] = useState("posts");
  const [posts, setPosts] = useState([]);
  const [settings, setSettings] = useState({
    top_banner_text: "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 5.000.000đ",
    top_banner_history: "[]",
    home_slider_data: "[]",
    home_slider_history: "[]"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { token } = useAuth();
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchPosts();
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_URL}/api/settings`);
      if (res.ok) {
        const data = await res.json();
        setSettings(prev => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error("Lỗi khi tải cài đặt:", error);
    }
  };

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/posts`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải bài viết:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, tieu_de) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bài viết "${tieu_de}"?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        fetchPosts(); // Cập nhật lại danh sách
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.message}`);
      }
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
      alert("Đã xảy ra lỗi hệ thống");
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (id) => {
    setEditingId(id);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleModalSuccess = () => {
    fetchPosts();
  };

  const handleSettingsChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleUploadSliderImage = async () => {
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
          const newUrl = `${API_URL}${data.url}`;
          
          const currentData = JSON.parse(settings.home_slider_data || "[]");
          currentData.push({ image: newUrl, title1: "Tiêu đề 1", title2: "Tiêu đề 2", desc: "Mô tả", link: "/san-pham" });
          
          const history = JSON.parse(settings.home_slider_history || "[]");
          if (!history.includes(newUrl)) {
            history.push(newUrl);
          }
          
          setSettings(prev => ({ 
            ...prev, 
            home_slider_data: JSON.stringify(currentData),
            home_slider_history: JSON.stringify(history)
          }));
        } else {
          alert('Lỗi upload ảnh');
        }
      } catch (e) {
        console.error(e);
        alert('Lỗi kết nối upload');
      }
    };
  };

  const removeSlide = (index) => {
    const currentData = JSON.parse(settings.home_slider_data || "[]");
    currentData.splice(index, 1);
    setSettings(prev => ({ ...prev, home_slider_data: JSON.stringify(currentData) }));
  };

  const updateSlide = (index, field, value) => {
    const currentData = JSON.parse(settings.home_slider_data || "[]");
    currentData[index][field] = value;
    setSettings(prev => ({ ...prev, home_slider_data: JSON.stringify(currentData) }));
  };

  const useHistorySliderImage = (url) => {
    const currentData = JSON.parse(settings.home_slider_data || "[]");
    currentData.push({ image: url, title1: "Tiêu đề mới", title2: "", desc: "", link: "/san-pham" });
    setSettings(prev => ({ ...prev, home_slider_data: JSON.stringify(currentData) }));
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      let settingsToSave = { ...settings };
      if (settings.top_banner_text && settings.top_banner_text.trim() !== '') {
        const history = JSON.parse(settings.top_banner_history || "[]");
        if (!history.includes(settings.top_banner_text.trim())) {
          history.unshift(settings.top_banner_text.trim());
          if (history.length > 10) history.pop();
          settingsToSave.top_banner_history = JSON.stringify(history);
        }
      }

      const res = await fetch(`${API_URL}/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(settingsToSave)
      });
      
      if (res.ok) {
        setSettings(settingsToSave);
        alert("Lưu thành công!");
      } else {
        alert("Lỗi khi lưu");
      }
    } catch (e) {
      console.error(e);
      alert("Lỗi hệ thống");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">
      
      {/* Header Area */}
      <div className="flex flex-col md:flex-row gap-4 mb-4 md:items-center justify-between">
        
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
          <button 
            onClick={() => setActiveTab("posts")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "posts" ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Bài viết & Trang
          </button>
          <button 
            onClick={() => setActiveTab("banner")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "banner" ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Banner Thông báo
          </button>
          <button 
            onClick={() => setActiveTab("slider")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "slider" ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Slider Trang chủ
          </button>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 w-full md:w-auto justify-end">
          {activeTab === "posts" && (
            <button 
              onClick={openAddModal} 
              className="w-full md:w-auto px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all shadow-sm"
            >
              + Thêm Bài viết
            </button>
          )}
          {(activeTab === "banner" || activeTab === "slider") && (
            <button 
              onClick={handleSaveSettings} 
              disabled={saving}
              className={`w-full md:w-auto px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-all shadow-sm ${saving ? 'opacity-70' : ''}`}
            >
              {saving ? 'Đang lưu...' : 'Lưu Thay đổi'}
            </button>
          )}
        </div>
      </div>

      {activeTab === "posts" && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto overflow-y-auto max-h-[calc(100vh-170px)]">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-6 py-4 font-semibold">Mã Bài Viết</th>
                <th className="px-6 py-4 font-semibold">Tiêu đề</th>
                <th className="px-6 py-4 font-semibold">Danh mục</th>
                <th className="px-6 py-4 font-semibold">Ngày tạo</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500 font-medium">Đang tải dữ liệu...</td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có bài viết nào
                  </td>
                </tr>
              ) : (
                posts.map((p) => (
                  <tr key={p.id} onClick={() => openEditModal(p.id)} className="hover:bg-slate-50/50 transition-colors cursor-pointer">
                    <td className="px-6 py-4 font-mono text-slate-500">{p.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{p.tieu_de}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold border border-purple-100">
                        {p.danh_muc}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(p.thoi_gian_tao).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={(e) => { e.stopPropagation(); openEditModal(p.id); }} className="text-xs font-medium text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded transition mr-2">Chi tiết</button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(p.id, p.tieu_de); }} className="text-xs font-medium text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded transition">Xóa</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {activeTab === "banner" && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-4xl">
          <h3 className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">Banner thông báo (Top Banner)</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nội dung hiển thị hiện tại</label>
              <input 
                type="text" 
                name="top_banner_text" 
                value={settings.top_banner_text || ""} 
                onChange={handleSettingsChange} 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" 
                placeholder="VD: Miễn phí vận chuyển toàn quốc cho đơn hàng từ 5.000.000đ"
              />
              <p className="text-xs text-slate-500 mt-2">Dòng chữ này sẽ được lưu vào Lịch sử bên dưới khi bạn bấm "Lưu thay đổi".</p>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Lịch sử Nội dung (Click để dùng lại)
              </label>
              <div className="flex flex-wrap gap-2">
                {JSON.parse(settings.top_banner_history || "[]").length === 0 ? (
                  <span className="text-sm text-slate-400 italic">Chưa có lịch sử.</span>
                ) : (
                  JSON.parse(settings.top_banner_history || "[]").map((text, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSettings(prev => ({ ...prev, top_banner_text: text }))}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-600 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 transition-colors shadow-sm text-left truncate max-w-full"
                      title={text}
                    >
                      {text}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "slider" && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-4xl space-y-6">
          <div className="flex items-center justify-between border-b pb-2 mb-4">
            <h3 className="text-lg font-bold text-slate-800">Slider Trang Chủ</h3>
            <button
              onClick={handleUploadSliderImage}
              className="px-4 py-1.5 bg-blue-50 text-blue-700 font-semibold text-sm rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              Tải ảnh mới
            </button>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              Lịch sử Hình ảnh (Click để thêm vào Slider hiện tại)
            </label>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {JSON.parse(settings.home_slider_history || "[]").length === 0 ? (
                <span className="text-sm text-slate-400 italic">Chưa có hình ảnh nào được tải lên.</span>
              ) : (
                JSON.parse(settings.home_slider_history || "[]").map((url, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => useHistorySliderImage(url)}
                    className="w-24 h-16 shrink-0 rounded-md border border-slate-200 overflow-hidden cursor-pointer hover:border-blue-500 hover:shadow-md transition-all relative group"
                  >
                    <img src={url} className="w-full h-full object-cover" alt="History" />
                    <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <span className="text-white text-xs font-bold bg-blue-600 px-1.5 py-0.5 rounded shadow">Dùng</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-700">Các slide đang hiển thị</label>
            {JSON.parse(settings.home_slider_data || "[]").length === 0 ? (
              <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-500">
                Chưa có slide nào. Hãy tải ảnh lên hoặc chọn từ lịch sử.
              </div>
            ) : (
              JSON.parse(settings.home_slider_data || "[]").map((slide, idx) => (
                <div key={idx} className="flex flex-col md:flex-row gap-4 p-4 border border-slate-200 rounded-xl bg-white shadow-sm relative">
                  <div className="w-full md:w-1/3 aspect-video rounded-lg overflow-hidden border border-slate-100 bg-slate-50 flex-shrink-0">
                    <img src={slide.image} alt="Slide" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-start">
                      <input 
                        type="text" 
                        value={slide.title1 || ""} 
                        onChange={(e) => updateSlide(idx, "title1", e.target.value)} 
                        placeholder="Tiêu đề 1 (VD: Nội thất Đương đại)" 
                        className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded focus:border-blue-500 text-sm font-bold text-slate-800 mr-8" 
                      />
                      <button 
                        onClick={() => removeSlide(idx)}
                        className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                        title="Xóa slide này"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                    <input 
                      type="text" 
                      value={slide.title2 || ""} 
                      onChange={(e) => updateSlide(idx, "title2", e.target.value)} 
                      placeholder="Tiêu đề 2 (Màu xanh, VD: Phong cách sống tinh tế)" 
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded focus:border-blue-500 text-sm text-blue-600 font-medium" 
                    />
                    <textarea 
                      value={slide.desc || ""} 
                      onChange={(e) => updateSlide(idx, "desc", e.target.value)} 
                      placeholder="Mô tả slide..." 
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded focus:border-blue-500 text-sm h-16 resize-none" 
                    />
                    <input 
                      type="text" 
                      value={slide.link || ""} 
                      onChange={(e) => updateSlide(idx, "link", e.target.value)} 
                      placeholder="Đường dẫn nút bấm (VD: /san-pham)" 
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded focus:border-blue-500 text-sm" 
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      
      <PostForm 
        isOpen={showModal} 
        onClose={handleModalClose} 
        postId={editingId} 
        onSuccess={handleModalSuccess} 
      />
    </div>
  );
}
