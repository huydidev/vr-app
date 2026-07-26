import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../../config";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ totalSpent: 0, orderCount: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        // Fetch User Info
        const resUser = await fetch(`${API_URL}/api/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // Fetch Orders to calculate stats
        const resOrders = await fetch(`${API_URL}/api/orders/my-orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (resUser.ok) {
          const userData = await resUser.json();
          setUser(userData.user);
        }

        if (resOrders.ok) {
          const ordersData = await resOrders.json();
          const totalSpent = ordersData.reduce((acc, order) => acc + order.tong_tien, 0);
          setStats({ totalSpent, orderCount: ordersData.length });
        }
      } catch (err) {
        console.error("Lỗi tải thông tin:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  if (loading) return <div className="p-12 text-center text-slate-500">Đang tải thông tin...</div>;
  if (!user) return <div className="p-12 text-center text-slate-500">Lỗi tải thông tin cá nhân.</div>;

  // Tính hạng thành viên
  let memberTier = "Thành viên Mới";
  let tierColor = "bg-slate-100 text-slate-700";
  if (stats.totalSpent > 20000000) {
    memberTier = "Thành viên Kim Cương";
    tierColor = "bg-sky-100 text-sky-700 border border-sky-200";
  } else if (stats.totalSpent > 10000000) {
    memberTier = "Thành viên Vàng";
    tierColor = "bg-blue-100 text-blue-700 border border-blue-200";
  } else if (stats.totalSpent > 5000000) {
    memberTier = "Thành viên Bạc";
    tierColor = "bg-slate-200 text-slate-800 border border-slate-300";
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Tài khoản của tôi</h1>
        <button 
          onClick={() => {
            localStorage.removeItem("token");
            navigate("/login");
          }}
          className="px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 font-semibold rounded-lg transition-colors"
        >
          Đăng xuất
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-center flex flex-col items-center">
            <div className="w-24 h-24 bg-gradient-to-tr from-amber-500 to-amber-700 text-white rounded-full flex items-center justify-center text-3xl font-extrabold shadow-lg mb-4">
              {user.ho_ten ? user.ho_ten.charAt(0).toUpperCase() : 'U'}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{user.ho_ten}</h2>
            <p className="text-slate-500 text-sm mt-1">{user.so_dien_thoai || 'Chưa cập nhật SĐT'}</p>
            <div className={`mt-4 px-4 py-1.5 rounded-full text-xs font-bold ${tierColor}`}>
              {memberTier}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 font-semibold text-slate-700">
              Menu quản lý
            </div>
            <div className="flex flex-col">
              <Link to="/profile" className="px-4 py-3 text-sm font-medium text-blue-700 bg-blue-50 border-l-4 border-blue-600">
                Thông tin cá nhân
              </Link>
              <Link to="/my-orders" className="px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors border-l-4 border-transparent">
                Lịch sử mua hàng
              </Link>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Thống kê mua sắm</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-sm font-medium text-slate-500 mb-1">Tổng tiền đã chi</p>
                <p className="text-2xl font-extrabold text-blue-600">{stats.totalSpent.toLocaleString('vi-VN')} ₫</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-sm font-medium text-slate-500 mb-1">Số đơn hàng</p>
                <p className="text-2xl font-extrabold text-slate-900">{stats.orderCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Cập nhật thông tin</h3>
            <p className="text-slate-500 text-sm mb-4">Tính năng cập nhật thông tin đang được bảo trì.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Họ tên</label>
                <input type="text" value={user.ho_ten || ''} disabled className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại</label>
                <input type="text" value={user.so_dien_thoai || ''} disabled className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
