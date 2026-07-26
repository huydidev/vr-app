import { useState, useEffect } from "react";

export default function ReportManage() {
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tận dụng /api/orders để lấy thống kê cơ bản
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const [orderRes, customerRes] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/api/orders`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${import.meta.env.VITE_API_URL}/api/auth/customers`, { headers: { "Authorization": `Bearer ${token}` } })
        ]);
        
        let totalRev = 0;
        let tOrders = 0;
        let tCustomers = 0;

        if (orderRes.ok) {
          const orders = await orderRes.json();
          tOrders = orders.length;
          totalRev = orders.reduce((acc, curr) => acc + curr.tong_tien, 0);
        }

        if (customerRes.ok) {
          const customers = await customerRes.json();
          tCustomers = customers.length;
        }

        setStats({ totalRevenue: totalRev, totalOrders: tOrders, totalCustomers: tCustomers });
      } catch (error) {
        console.error("Lỗi khi tải báo cáo:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-slate-500">Đang tạo báo cáo...</div>;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Báo cáo & Thống kê</h1>
          <p className="text-slate-500 mt-1 font-medium">Phân tích chuyên sâu hiệu quả kinh doanh</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-semibold text-slate-500">Tổng doanh thu</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.totalRevenue.toLocaleString('vi-VN')} đ</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-semibold text-slate-500">Tổng số đơn hàng</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.totalOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-semibold text-slate-500">Tổng số khách hàng</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">{stats.totalCustomers}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center min-h-[300px]">
        <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
        <p className="text-slate-500 font-medium">Khu vực hiển thị Biểu đồ (Sẽ cập nhật ở giai đoạn sau)</p>
      </div>
    </div>
  );
}
