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
  const [expandedSets, setExpandedSets] = useState([]);

  const toggleSet = (id) => {
    setExpandedSets(prev => 
      prev.includes(id) ? prev.filter(setId => setId !== id) : [...prev, id]
    );
  };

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

  const toggleHomeDisplay = async (id, currentVal) => {
    try {
      const newVal = currentVal === 1 ? 0 : 1;
      const res = await fetch(`${API_URL}/api/posts/${id}/toggle-home`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ hien_thi_home: newVal })
      });
      if (res.ok) {
        setPosts(posts.map(p => p.id === id ? { ...p, hien_thi_home: newVal } : p));
      } else {
        alert('Lỗi cập nhật trạng thái hiển thị');
      }
    } catch (error) {
      console.error(error);
      alert('Lỗi kết nối');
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

  const homeSliderSets = JSON.parse(settings.home_slider_sets || "[]");
  const topBannerList = JSON.parse(settings.top_banner_list || "[]");

  // --- BANNERS ---
  const handleAddBanner = () => {
    const newBanner = { id: Date.now().toString(), text: "Banner mới (Sửa text tại đây)" };
    const newList = [newBanner, ...topBannerList];
    setSettings(prev => ({ ...prev, top_banner_list: JSON.stringify(newList) }));
  };

  const updateBannerText = (id, text) => {
    const newList = topBannerList.map(b => b.id === id ? { ...b, text } : b);
    setSettings(prev => ({ ...prev, top_banner_list: JSON.stringify(newList) }));
  };

  const removeBanner = (id) => {
    const newList = topBannerList.filter(b => b.id !== id);
    setSettings(prev => ({ ...prev, top_banner_list: JSON.stringify(newList) }));
  };

  const applyBannerToHome = (text) => {
    setSettings(prev => ({ ...prev, top_banner_text: text }));
  };

  // --- SLIDER SETS ---
  const handleAddSliderSet = () => {
    const newSet = { id: Date.now().toString(), name: "Bộ ảnh mới", slides: [] };
    const newSets = [newSet, ...homeSliderSets];
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const updateSliderSetName = (id, name) => {
    const newSets = homeSliderSets.map(s => s.id === id ? { ...s, name } : s);
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const removeSliderSet = (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa bộ ảnh này?")) return;
    const newSets = homeSliderSets.filter(s => s.id !== id);
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const applySliderSetToHome = (setId) => {
    const set = homeSliderSets.find(s => s.id === setId);
    if (set) {
      setSettings(prev => ({ ...prev, home_slider_data: JSON.stringify(set.slides) }));
    }
  };

  // --- SET SLIDES ---
  const handleUploadSliderImage = async (setId) => {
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
          const newUrl = data.url; // Save relative URL
          
          const newSets = homeSliderSets.map(s => {
             if (s.id === setId) {
                return { ...s, slides: [...s.slides, { image: newUrl, title1: "Tiêu đề 1", title2: "Tiêu đề 2", desc: "Mô tả", link: "/san-pham" }] };
             }
             return s;
          });
          
          const history = JSON.parse(settings.home_slider_history || "[]");
          if (!history.includes(newUrl)) {
            history.push(newUrl);
          }
          
          setSettings(prev => ({ 
            ...prev, 
            home_slider_sets: JSON.stringify(newSets),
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

  const removeSlide = (setId, index) => {
    const newSets = homeSliderSets.map(s => {
       if (s.id === setId) {
          const newSlides = [...s.slides];
          newSlides.splice(index, 1);
          return { ...s, slides: newSlides };
       }
       return s;
    });
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const updateSlide = (setId, index, field, value) => {
    const newSets = homeSliderSets.map(s => {
       if (s.id === setId) {
          const newSlides = [...s.slides];
          newSlides[index][field] = value;
          return { ...s, slides: newSlides };
       }
       return s;
    });
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const useHistorySliderImage = (setId, url) => {
    const newSets = homeSliderSets.map(s => {
       if (s.id === setId) {
          return { ...s, slides: [...s.slides, { image: url, title1: "Tiêu đề mới", title2: "", desc: "", link: "/san-pham" }] };
       }
       return s;
    });
    setSettings(prev => ({ ...prev, home_slider_sets: JSON.stringify(newSets) }));
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const settingsToSave = { ...settings };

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
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "posts" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Bài viết & Trang
          </button>
          <button 
            onClick={() => setActiveTab("banner")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "banner" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Banner Thông báo
          </button>
          <button 
            onClick={() => setActiveTab("slider")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "slider" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Slider Trang chủ
          </button>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 w-full md:w-auto justify-end">
          {activeTab === "posts" && (
            <button 
              onClick={openAddModal} 
              className="w-full md:w-auto px-5 py-2.5 bg-[#1e3a8a] text-white text-sm font-medium rounded-lg hover:bg-blue-900 transition-all shadow-sm"
            >
              + Thêm Bài viết
            </button>
          )}
          {(activeTab === "banner" || activeTab === "slider") && (
            <button 
              onClick={handleSaveSettings} 
              disabled={saving}
              className={`w-full md:w-auto px-5 py-2.5 bg-[#1e3a8a] text-white text-sm font-medium rounded-lg hover:bg-blue-900 transition-all shadow-sm ${saving ? 'opacity-70' : ''}`}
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
                <th className="px-6 py-4 font-semibold text-center">Hiển thị Home</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500 font-medium">Đang tải dữ liệu...</td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có bài viết nào
                  </td>
                </tr>
              ) : (
                posts.map((p) => (
                  <tr key={p.id} onClick={() => openEditModal(p.id)} className="hover:bg-slate-50/50 transition-colors cursor-pointer">
                    <td className="px-6 py-4 font-mono text-slate-500">{p.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{p.tieu_de}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-[#1e3a8a] rounded text-xs font-semibold border border-blue-100">
                        {p.danh_muc}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(p.thoi_gian_tao).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        checked={p.hien_thi_home === 1} 
                        onChange={() => toggleHomeDisplay(p.id, p.hien_thi_home)} 
                        className="w-5 h-5 cursor-pointer accent-[#1e3a8a] hover:scale-110 transition-transform" 
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={(e) => { e.stopPropagation(); openEditModal(p.id); }} className="text-xs font-medium text-[#1e3a8a] hover:text-white bg-blue-50 hover:bg-[#1e3a8a] px-3 py-1.5 rounded transition mr-2">Chi tiết</button>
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
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-4xl space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="text-lg font-bold text-slate-800">Quản lý Banner Thông Báo</h3>
            <button
              onClick={handleAddBanner}
              className="px-4 py-2 bg-blue-50 text-[#1e3a8a] font-semibold text-sm rounded-lg border border-blue-200 hover:bg-[#1e3a8a] hover:text-white transition-colors"
            >
              + Thêm Banner Mới
            </button>
          </div>

          <div className="space-y-4">
            {topBannerList.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-500">
                Chưa có banner nào. Hãy thêm mới.
              </div>
            ) : (
              topBannerList.map((banner) => (
                <div key={banner.id} className={`flex flex-col md:flex-row gap-4 p-4 border rounded-xl transition-all ${settings.top_banner_text === banner.text ? 'border-[#1e3a8a] bg-blue-50/30 shadow-sm' : 'border-slate-200 bg-white'}`}>
                  <div className="flex-1">
                    <input 
                      type="text" 
                      value={banner.text} 
                      onChange={(e) => updateBannerText(banner.id, e.target.value)} 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] transition-colors"
                      placeholder="Nhập nội dung banner..."
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => applyBannerToHome(banner.text)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors border ${settings.top_banner_text === banner.text ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
                    >
                      {settings.top_banner_text === banner.text ? 'Đang áp dụng' : 'Áp dụng ra Home'}
                    </button>
                    <button 
                      onClick={() => removeBanner(banner.id)}
                      className="px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "slider" && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 max-w-4xl space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="text-lg font-bold text-slate-800">Quản lý Bộ Slider Trang Chủ</h3>
            <button
              onClick={handleAddSliderSet}
              className="px-4 py-2 bg-blue-50 text-[#1e3a8a] font-semibold text-sm rounded-lg border border-blue-200 hover:bg-[#1e3a8a] hover:text-white transition-colors"
            >
              + Tạo Bộ Ảnh Mới
            </button>
          </div>
          
          <div className="space-y-8">
            {homeSliderSets.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-500">
                Chưa có bộ ảnh nào. Hãy tạo mới.
              </div>
            ) : (
              homeSliderSets.map((set) => {
                const isApplied = settings.home_slider_data === JSON.stringify(set.slides);
                return (
                  <div key={set.id} className={`border rounded-xl p-6 transition-all ${isApplied ? 'border-[#1e3a8a] bg-blue-50/10 shadow-sm' : 'border-slate-200 bg-white'}`}>
                    <div className={`flex flex-col md:flex-row items-center justify-between gap-4 ${expandedSets.includes(set.id) ? 'border-b border-slate-100 pb-4 mb-4' : ''}`}>
                      <div className="flex-1 w-full">
                        <input 
                          type="text" 
                          value={set.name} 
                          onChange={(e) => updateSliderSetName(set.id, e.target.value)} 
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] font-bold text-slate-800 text-lg"
                          placeholder="Tên bộ ảnh (VD: Khuyến mãi Hè)"
                        />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button 
                          onClick={() => toggleSet(set.id)}
                          className="px-4 py-2 text-sm font-medium text-[#1e3a8a] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-2"
                        >
                          {expandedSets.includes(set.id) ? (
                            <>Thu gọn <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg></>
                          ) : (
                            <>Sửa ảnh ({set.slides.length}) <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></>
                          )}
                        </button>
                        <button 
                          onClick={() => applySliderSetToHome(set.id)}
                          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors border ${isApplied ? 'bg-[#1e3a8a] text-white border-[#1e3a8a]' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}
                        >
                          {isApplied ? 'Đang áp dụng' : 'Áp dụng ra Home'}
                        </button>
                        <button 
                          onClick={() => removeSliderSet(set.id)}
                          className="px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          Xóa Bộ
                        </button>
                      </div>
                    </div>

                    {expandedSets.includes(set.id) && (
                      <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="block text-sm font-semibold text-slate-700">Ảnh trong bộ này ({set.slides.length})</label>
                        <button
                          onClick={() => handleUploadSliderImage(set.id)}
                          className="px-3 py-1.5 bg-blue-50 text-[#1e3a8a] font-semibold text-xs rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                          Tải ảnh lên
                        </button>
                      </div>

                      {set.slides.length === 0 ? (
                        <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-slate-500 text-sm">
                          Chưa có ảnh. Bấm "Tải ảnh lên" để thêm.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          {set.slides.map((slide, idx) => (
                            <div key={idx} className="flex flex-row items-start gap-4 p-3 border border-slate-200 rounded-xl bg-slate-50 shadow-sm relative group">
                              <div className="w-1/3 shrink-0 aspect-video rounded-lg overflow-hidden border border-slate-100 bg-white">
                                <img src={slide.image?.startsWith('/uploads') ? `${API_URL}${slide.image}` : slide.image} alt="Slide" className="w-full h-full object-cover" />
                              </div>
                              <button 
                                onClick={() => removeSlide(set.id, idx)}
                                className="absolute top-2 right-2 p-1 bg-white/80 backdrop-blur text-red-500 hover:bg-red-500 hover:text-white rounded-md transition-colors opacity-0 group-hover:opacity-100 shadow-sm z-10"
                                title="Xóa slide này"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                              </button>
                              
                              <div className="flex-1 flex flex-col gap-2 pt-1 pr-6">
                                <input 
                                  type="text" 
                                  value={slide.title1 || ""} 
                                  onChange={(e) => updateSlide(set.id, idx, "title1", e.target.value)} 
                                  placeholder="Tiêu đề 1" 
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded focus:border-[#1e3a8a] text-xs font-bold text-slate-800" 
                                />
                                <input 
                                  type="text" 
                                  value={slide.title2 || ""} 
                                  onChange={(e) => updateSlide(set.id, idx, "title2", e.target.value)} 
                                  placeholder="Tiêu đề 2" 
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded focus:border-[#1e3a8a] text-xs text-[#1e3a8a] font-medium" 
                                />
                                <textarea
                                  value={slide.desc || ""}
                                  onChange={(e) => updateSlide(set.id, idx, "desc", e.target.value)}
                                  placeholder="Mô tả..."
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded focus:border-[#1e3a8a] text-xs h-12 resize-none"
                                />
                                <input 
                                  type="text" 
                                  value={slide.link || ""} 
                                  onChange={(e) => updateSlide(set.id, idx, "link", e.target.value)} 
                                  placeholder="Link (VD: /san-pham)" 
                                  className="w-full px-2 py-1 bg-white border border-slate-200 rounded focus:border-[#1e3a8a] text-xs" 
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    )}
                  </div>
                );
              })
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
