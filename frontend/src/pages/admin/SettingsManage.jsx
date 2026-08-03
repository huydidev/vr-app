import { API_URL } from "../../config";
import { useState, useEffect } from "react";

export default function SettingsManage() {
  const [activeTab, setActiveTab] = useState("store");
  const [settings, setSettings] = useState({
    store_name: "",
    store_address: "",
    store_phone: "",
    store_email: "",
    shipping_fee: "",
    enable_cod: "true",
    enable_bank: "true"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_URL}/api/settings`);
        if (res.ok) {
          const data = await res.json();
          setSettings(prev => ({ ...prev, ...data }));
        }
      } catch (error) {
        console.error("Lỗi lấy cấu hình:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setSettings(prev => ({ ...prev, [name]: checked ? "true" : "false" }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      
      if (res.ok) {
        setMessage({ type: "success", text: "Lưu cấu hình thành công!" });
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } else {
        setMessage({ type: "error", text: "Lỗi khi lưu cấu hình." });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Đang tải cấu hình...</div>;

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">
      <div className="flex flex-col md:flex-row gap-4 mb-4 md:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar w-full md:w-auto">
          <button 
            onClick={() => setActiveTab("store")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "store" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Thông tin Cửa hàng
          </button>
          <button 
            onClick={() => setActiveTab("shipping")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "shipping" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Vận chuyển
          </button>
          <button 
            onClick={() => setActiveTab("payment")}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-2 border ${activeTab === "payment" ? "bg-[#1e3a8a] text-white border-[#1e3a8a] shadow-sm" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300"}`}
          >
            Thanh toán
          </button>
        </div>

        <button 
          onClick={handleSave}
          disabled={saving}
          className="w-full md:w-auto shrink-0 px-4 py-2 bg-[#1e3a8a] text-white text-sm font-medium rounded-lg hover:bg-blue-800 transition-all shadow-sm shadow-[#1e3a8a]/20 active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 border border-transparent"
        >
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl font-medium border mb-6 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
          {message.text}
        </div>
      )}

      {/* Tab Content */}
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-200">
        {activeTab === "store" && (
          <div className="space-y-6 max-w-2xl">
            <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Thông tin liên hệ</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tên Cửa Hàng</label>
                <input type="text" name="store_name" value={settings.store_name} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Địa chỉ</label>
                <input type="text" name="store_address" value={settings.store_address} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Số điện thoại</label>
                  <input type="text" name="store_phone" value={settings.store_phone} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email liên hệ</label>
                  <input type="email" name="store_email" value={settings.store_email} onChange={handleChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="space-y-6 max-w-2xl">
            <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Cấu hình Vận chuyển</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phí giao hàng mặc định (VNĐ)</label>
                <input type="number" name="shipping_fee" value={settings.shipping_fee} onChange={handleChange} className="w-full max-w-xs px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
                <p className="text-sm text-slate-500 mt-2">Mức phí cơ bản áp dụng cho mọi đơn hàng không thuộc diện miễn phí ship.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "payment" && (
          <div className="space-y-6 max-w-2xl">
            <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Phương thức Thanh toán</h3>
            <div className="space-y-4">
              <label className="flex items-start gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input type="checkbox" name="enable_cod" checked={settings.enable_cod === "true"} onChange={handleChange} className="mt-1 w-5 h-5 text-[#1e3a8a] rounded border-slate-300 focus:ring-blue-500" />
                <div>
                  <p className="font-semibold text-slate-900">Thanh toán khi nhận hàng (COD)</p>
                  <p className="text-sm text-slate-500">Cho phép khách hàng thanh toán bằng tiền mặt khi nhận bưu kiện.</p>
                </div>
              </label>
              
              <label className="flex items-start gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input type="checkbox" name="enable_bank" checked={settings.enable_bank === "true"} onChange={handleChange} className="mt-1 w-5 h-5 text-[#1e3a8a] rounded border-slate-300 focus:ring-blue-500" />
                <div>
                  <p className="font-semibold text-slate-900">Chuyển khoản ngân hàng</p>
                  <p className="text-sm text-slate-500">Khách hàng sẽ chuyển khoản thủ công qua số tài khoản được cung cấp sau khi đặt hàng.</p>
                </div>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
