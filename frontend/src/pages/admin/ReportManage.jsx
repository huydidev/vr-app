import { API_URL } from "../../config";
import { useState, useEffect, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from "recharts";

export default function ReportManage() {
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0 });
  const [ordersData, setOrdersData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        
        const [orderRes, customerRes] = await Promise.all([
          fetch(`${API_URL}/api/orders`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_URL}/api/auth/customers`, { headers: { "Authorization": `Bearer ${token}` } })
        ]);
        
        let totalRev = 0;
        let tOrders = 0;
        let tCustomers = 0;
        let ordersList = [];

        if (orderRes.ok) {
          const orders = await orderRes.json();
          ordersList = orders;
          tOrders = orders.length;
          totalRev = orders.reduce((acc, curr) => acc + curr.tong_tien, 0);
        }

        if (customerRes.ok) {
          const customers = await customerRes.json();
          tCustomers = customers.length;
        }

        setStats({ totalRevenue: totalRev, totalOrders: tOrders, totalCustomers: tCustomers });
        setOrdersData(ordersList);
      } catch (error) {
        console.error("Lỗi khi tải báo cáo:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const chartData = useMemo(() => {
    // Gom nhóm doanh thu theo ngày
    const grouped = ordersData.reduce((acc, order) => {
      const date = new Date(order.thoi_gian_tao).toLocaleDateString('vi-VN');
      if (!acc[date]) acc[date] = 0;
      acc[date] += order.tong_tien;
      return acc;
    }, {});

    return Object.keys(grouped).map(date => ({
      date,
      revenue: grouped[date]
    })).reverse(); // Đảo ngược để theo thứ tự thời gian từ cũ đến mới (giả sử orders fetch về là DESC)
  }, [ordersData]);

  if (loading) return <div className="p-8 text-slate-500 font-medium">Đang tổng hợp báo cáo...</div>;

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
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tổng doanh thu</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">{stats.totalRevenue.toLocaleString('vi-VN')} đ</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tổng số đơn hàng</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-2">{stats.totalOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tổng khách hàng</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">{stats.totalCustomers}</p>
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-lg font-bold text-slate-800 mb-6">Biểu đồ Doanh thu theo Ngày</h2>
        <div className="h-[400px] w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis 
                  tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12}} 
                  dx={-10}
                />
                <Tooltip 
                  formatter={(value) => [`${value.toLocaleString('vi-VN')} đ`, 'Doanh thu']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              <p>Chưa có dữ liệu giao dịch</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
