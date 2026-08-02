import { API_URL } from "../../config";
import { useState, useEffect } from "react";
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart, BarChart, Bar, Legend, PieChart, Pie, Cell
} from "recharts";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function ReportManage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    totalOrders: 0,
    totalCustomers: 0
  });
  const [chartDataTime, setChartDataTime] = useState([]);
  const [chartDataCategory, setChartDataCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all');
  const [timeChartType, setTimeChartType] = useState('area');
  const [pieMetric, setPieMetric] = useState('revenue');

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        
        const [statsRes, customerRes] = await Promise.all([
          fetch(`${API_URL}/api/orders/stats?filter=${timeFilter}`, { headers: { "Authorization": `Bearer ${token}` } }),
          fetch(`${API_URL}/api/auth/customers`, { headers: { "Authorization": `Bearer ${token}` } })
        ]);
        
        let tCustomers = 0;
        if (customerRes.ok) {
          const customers = await customerRes.json();
          tCustomers = customers.length;
        }

        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats({ 
            totalRevenue: data.totalRevenue || 0, 
            totalProfit: data.totalProfit || 0,
            totalOrders: data.totalOrders || 0, 
            totalCustomers: tCustomers 
          });
          setChartDataTime(data.chartDataTime || []);
          setChartDataCategory(data.chartDataCategory || []);
        }

      } catch (error) {
        console.error("Lỗi khi tải báo cáo:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [timeFilter]);

  return (
    <div className="max-w-6xl mx-auto relative -mt-2 md:-mt-4">
      <div className="flex justify-end mb-6">
        <div className="shrink-0">
          <select 
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm cursor-pointer"
          >
            <option value="all">Toàn thời gian</option>
            <option value="day">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
            <option value="year">Năm nay</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 font-medium">Đang tổng hợp báo cáo...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Doanh thu</p>
              <p className="text-2xl font-extrabold text-blue-600 mt-2">{stats.totalRevenue.toLocaleString('vi-VN')} đ</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Lợi nhuận</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-2">{stats.totalProfit.toLocaleString('vi-VN')} đ</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Đơn hàng</p>
              <p className="text-2xl font-extrabold text-indigo-600 mt-2">{stats.totalOrders}</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Khách hàng</p>
              <p className="text-2xl font-extrabold text-purple-600 mt-2">{stats.totalCustomers}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">Biểu đồ Doanh thu & Lợi nhuận</h2>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setTimeChartType('area')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${timeChartType === 'area' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Đường
                  </button>
                  <button 
                    onClick={() => setTimeChartType('bar')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${timeChartType === 'bar' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Cột
                  </button>
                </div>
              </div>
              <div className="h-[300px] w-full">
                {chartDataTime.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    {timeChartType === 'area' ? (
                      <AreaChart data={chartDataTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                        <YAxis 
                          tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#64748b', fontSize: 11}} 
                          dx={-10}
                        />
                        <Tooltip 
                          formatter={(value, name) => [`${value.toLocaleString('vi-VN')} đ`, name === 'revenue' ? 'Doanh thu' : 'Lợi nhuận']}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend verticalAlign="top" height={36}/>
                        <Area type="monotone" dataKey="revenue" name="Doanh thu" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                        <Area type="monotone" dataKey="profit" name="Lợi nhuận" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorProf)" />
                      </AreaChart>
                    ) : (
                      <BarChart data={chartDataTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} dy={10} />
                        <YAxis 
                          tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#64748b', fontSize: 11}} 
                          dx={-10}
                        />
                        <Tooltip 
                          formatter={(value, name) => [`${value.toLocaleString('vi-VN')} đ`, name === 'revenue' ? 'Doanh thu' : 'Lợi nhuận']}
                          cursor={{fill: '#f8fafc'}}
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend verticalAlign="top" height={36}/>
                        <Bar dataKey="revenue" name="Doanh thu" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="profit" name="Lợi nhuận" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <p>Không có dữ liệu trong khoảng thời gian này</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-800">Hiệu quả theo Danh mục</h2>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                  <button 
                    onClick={() => setPieMetric('revenue')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${pieMetric === 'revenue' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Doanh thu
                  </button>
                  <button 
                    onClick={() => setPieMetric('profit')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${pieMetric === 'profit' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Lợi nhuận
                  </button>
                </div>
              </div>
              <div className="h-[300px] w-full">
                {chartDataCategory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartDataCategory}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey={pieMetric}
                        nameKey="category"
                      >
                        {chartDataCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value, name) => [`${value.toLocaleString('vi-VN')} đ`, name]}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <p>Không có dữ liệu danh mục</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
