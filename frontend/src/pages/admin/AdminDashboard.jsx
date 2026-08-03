import { API_URL } from '../../config';
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all');
  const { token } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/orders/stats?filter=${timeFilter}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Lỗi lấy thống kê:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token, timeFilter]);

  if (loading) return <div className="p-8 text-slate-600">Đang tải thống kê...</div>;
  if (!stats) return <div className="p-8 text-red-500">Không thể tải dữ liệu</div>;

  return (
    <div className="max-w-6xl mx-auto -mt-2 md:-mt-4">
      
      {/* Bộ lọc thời gian */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Thống kê</h2>
        <select 
          value={timeFilter}
          onChange={(e) => setTimeFilter(e.target.value)}
          className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer transition-colors"
        >
          <option value="day">Hôm nay</option>
          <option value="week">Tuần này</option>
          <option value="month">Tháng này</option>
          <option value="quarter">Quý này</option>
          <option value="year">Năm nay</option>
          <option value="all">Tất cả thời gian</option>
        </select>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-sm font-medium text-slate-500">Tổng doanh thu</p>
          <p className="text-3xl font-bold text-slate-900">{stats.totalRevenue.toLocaleString('vi-VN')} ₫</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-2">
          <p className="text-sm font-medium text-slate-500">Tổng số đơn hàng</p>
          <p className="text-3xl font-bold text-slate-900">{stats.totalOrders} <span className="text-base font-normal text-slate-500">đơn</span></p>
        </div>

        <div className="bg-amber-50 p-6 rounded-xl border border-amber-200 shadow-sm flex flex-col gap-2">
          <p className="text-sm font-medium text-amber-800">Cần xử lý (Chờ xác nhận)</p>
          <p className="text-3xl font-bold text-amber-900">{stats.pendingOrders} <span className="text-base font-normal text-amber-700">đơn</span></p>
        </div>
      </div>

      {/* Bảng Đơn hàng gần đây */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-lg font-bold text-slate-800">Đơn hàng mới nhất</h2>
          <Link to="/admin/orders" className="text-sm font-medium text-[#1e3a8a] hover:underline">Xem tất cả</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-medium">Mã đơn</th>
                <th className="px-4 py-3 font-medium">Khách hàng</th>
                <th className="px-4 py-3 font-medium">Thời gian</th>
                <th className="px-4 py-3 font-medium">Tổng tiền</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentOrders.length === 0 ? (
                <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-500">Chưa có đơn hàng nào.</td></tr>
              ) : (
                stats.recentOrders.map(o => (
                  <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{o.id.split('-')[0].toUpperCase()}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{o.nguoi_nhan}</td>
                    <td className="px-4 py-3 text-slate-600 text-xs">{new Date(o.thoi_gian_tao).toLocaleString('vi-VN')}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{o.tong_tien.toLocaleString('vi-VN')} ₫</td>
                    <td className="px-4 py-3">
                      {o.trang_thai === 1 && <span className="px-2 py-1 rounded bg-amber-100 text-amber-800 text-xs font-bold">Chờ xác nhận</span>}
                      {o.trang_thai === 2 && <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs font-bold">Đang giao hàng</span>}
                      {o.trang_thai === 3 && <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">Hoàn tất</span>}
                      {o.trang_thai === 4 && <span className="px-2 py-1 rounded bg-red-100 text-red-800 text-xs font-bold">Đã hủy</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
