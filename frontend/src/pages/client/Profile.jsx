import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API_URL } from "../../config";
import InvoiceModal from '../../components/support/InvoiceModal';
import { VIETNAM_PROVINCES } from "@/data/VietnamProvinces";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [warrantyRequests, setWarrantyRequests] = useState([]);
  const [stats, setStats] = useState({ totalSpent: 0, orderCount: 0 });
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'info');
  const [orderFilter, setOrderFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [warrantyNote, setWarrantyNote] = useState('');
  const [warrantyImage, setWarrantyImage] = useState(null);
  const [submittingWarranty, setSubmittingWarranty] = useState(false);

  // Address states
  const [addresses, setAddresses] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deleteAddressId, setDeleteAddressId] = useState(null);
  const [addressForm, setAddressForm] = useState({
    nguoi_nhan: '', so_dien_thoai: '', tinh_thanh: '',
    quan_huyen: '', phuong_xa: '', so_nha_ten_duong: '', la_mac_dinh: false
  });
  const selectedProvObj = VIETNAM_PROVINCES.find(p => p.name === addressForm.tinh_thanh);
  const availableDistricts = selectedProvObj ? selectedProvObj.districts : [];
  
  // Edit states
  const [editTab, setEditTab] = useState('profile');
  const [hoTen, setHoTen] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [updatingPass, setUpdatingPass] = useState(false);
  const [passMsg, setPassMsg] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const resUser = await fetch(`${API_URL}/api/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const resOrders = await fetch(`${API_URL}/api/orders/my-orders`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const resAddresses = await fetch(`${API_URL}/api/addresses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const resWarranties = await fetch(`${API_URL}/api/orders/my-warranties`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const resWarrantyReqs = await fetch(`${API_URL}/api/warranties/my-requests`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (resUser.ok) {
          const userData = await resUser.json();
          setUser(userData.user);
          setHoTen(userData.user.ho_ten || "");
        }

        if (resOrders.ok) {
          const ordersData = await resOrders.json();
          setOrders(ordersData);
          const totalSpent = ordersData
            .filter(order => Number(order.trang_thai) === 3)
            .reduce((acc, order) => acc + (order.tong_tien || 0), 0);
          const orderCount = ordersData.filter(order => Number(order.trang_thai) !== 4).length;
          setStats({ totalSpent, orderCount });
        }

        if (resAddresses.ok) {
          const addrs = await resAddresses.json();
          setAddresses(addrs);
        }

        if (resWarranties.ok) {
          const wData = await resWarranties.json();
          setWarranties(wData);
        }

        if (resWarrantyReqs.ok) {
          const wReqs = await resWarrantyReqs.json();
          setWarrantyRequests(wReqs);
        }
      } catch (err) {
        console.error("Lỗi tải thông tin:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate, token]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setProfileMsg("");
    try {
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ho_ten: hoTen })
      });
      const data = await res.json();
      if (res.ok) {
        setProfileMsg("Cập nhật thành công!");
        setUser(prev => ({...prev, ho_ten: hoTen}));
        setTimeout(() => setActiveTab('info'), 1000);
      } else {
        setProfileMsg(data.message || "Lỗi cập nhật");
      }
    } catch (err) {
      setProfileMsg("Lỗi hệ thống");
    } finally {
      setUpdatingProfile(false);
      setTimeout(() => setProfileMsg(""), 3000);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setUpdatingPass(true);
    setPassMsg("");
    try {
      const res = await fetch(`${API_URL}/api/auth/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(passwords)
      });
      const data = await res.json();
      if (res.ok) {
        setPassMsg("Đổi mật khẩu thành công!");
        setPasswords({ currentPassword: "", newPassword: "" });
      } else {
        setPassMsg(data.message || "Lỗi cập nhật");
      }
    } catch (err) {
      setPassMsg("Lỗi hệ thống");
    } finally {
      setUpdatingPass(false);
      setTimeout(() => setPassMsg(""), 3000);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const url = editingAddress ? `${API_URL}/api/addresses/${editingAddress.id}` : `${API_URL}/api/addresses`;
      const method = editingAddress ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(addressForm)
      });
      if (res.ok) {
        setShowAddressModal(false);
        setEditingAddress(null);
        const resAddresses = await fetch(`${API_URL}/api/addresses`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resAddresses.ok) setAddresses(await resAddresses.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAddress = async () => {
    if (!deleteAddressId) return;
    const id = deleteAddressId;
    setDeleteAddressId(null);
    try {
      const res = await fetch(`${API_URL}/api/addresses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const resAddresses = await fetch(`${API_URL}/api/addresses`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resAddresses.ok) setAddresses(await resAddresses.json());
      }
    } catch (err) {}
  };

  const handleSetDefaultAddress = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/addresses/${id}/default`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const resAddresses = await fetch(`${API_URL}/api/addresses`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (resAddresses.ok) setAddresses(await resAddresses.json());
      }
    } catch (err) {}
  };

  if (loading) return <div className="p-12 text-center text-slate-500">Đang tải thông tin...</div>;
  if (!user) return <div className="p-12 text-center text-slate-500">Lỗi tải thông tin cá nhân.</div>;

  const getStatusText = (status) => {
    switch (status) {
      case 1: return <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium whitespace-nowrap">Chờ xác nhận</span>;
      case 2: return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium whitespace-nowrap">Đang giao</span>;
      case 3: return <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium whitespace-nowrap">Hoàn tất</span>;
      case 4: return <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium whitespace-nowrap">Đã hủy</span>;
      default: return <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-medium whitespace-nowrap">Không rõ</span>;
    }
  };

  const renderProfileInfo = () => (
    <div className="p-6 md:p-8 animate-fade-in">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Thống kê mua sắm</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 pb-8 border-b border-slate-100">
        <div className="p-4 bg-slate-50 rounded border border-slate-100 text-center">
          <p className="text-sm font-medium text-slate-500 mb-1">Tổng tiền đã chi</p>
          <p className="text-2xl font-bold text-blue-800">{stats.totalSpent.toLocaleString('vi-VN')} ₫</p>
        </div>
        <div className="p-4 bg-slate-50 rounded border border-slate-100 text-center">
          <p className="text-sm font-medium text-slate-500 mb-1">Số đơn hàng</p>
          <p className="text-2xl font-bold text-slate-800">{stats.orderCount}</p>
        </div>
      </div>

      <h3 className="text-lg font-bold text-slate-800 mb-4">Thông tin tài khoản</h3>
      <div className="mb-2">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-slate-500 text-sm text-right font-medium">Tên đăng nhập</div>
          <div className="col-span-2 text-slate-800 font-medium">{user.username || user.so_dien_thoai}</div>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-slate-500 text-sm text-right font-medium">Họ & Tên</div>
          <div className="col-span-2 text-slate-800 font-medium">{user.ho_ten || 'Chưa cập nhật'}</div>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-slate-500 text-sm text-right font-medium">Số điện thoại</div>
          <div className="col-span-2 text-slate-800 font-medium">{user.so_dien_thoai || 'Chưa cập nhật'}</div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="col-start-2 col-span-2">
            <button onClick={() => setActiveTab('edit')} className="px-6 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded transition-colors font-medium text-sm shadow-sm">
              Sửa hồ sơ
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAddresses = () => (
    <div className="p-6 md:p-8 animate-fade-in h-full flex flex-col">
      <div className="border-b border-slate-100 pb-4 mb-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Địa chỉ của tôi</h2>
          <p className="text-sm text-slate-500">Quản lý thông tin giao hàng</p>
        </div>
        <button 
          onClick={() => {
            setEditingAddress(null);
            setAddressForm({ nguoi_nhan: '', so_dien_thoai: '', tinh_thanh: '', quan_huyen: '', phuong_xa: '', so_nha_ten_duong: '', la_mac_dinh: false });
            setShowAddressModal(true);
          }}
          className="text-sm font-medium text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors border border-blue-200"
        >
          + Thêm địa chỉ mới
        </button>
      </div>
      
      {addresses.length > 0 ? (
        <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1" style={{ maxHeight: '260px' }}>
          {addresses.map(addr => (
            <div key={addr.id} className={`p-4 border rounded relative ${addr.la_mac_dinh === 1 ? 'border-blue-800 bg-blue-50/10' : 'border-slate-200 bg-white'}`}>
              {addr.la_mac_dinh === 1 && (
                <span className="absolute top-4 right-4 text-xs font-medium border border-blue-800 text-blue-800 px-2.5 py-0.5 rounded-sm">Mặc định</span>
              )}
              <div className="pr-20">
                <p className="font-bold text-slate-800 flex items-center gap-2 mb-1">
                  {addr.nguoi_nhan} 
                  <span className="text-slate-300 font-normal">|</span> 
                  <span className="text-slate-600 font-medium">{addr.so_dien_thoai}</span>
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {addr.so_nha_ten_duong}, {addr.phuong_xa}, {addr.quan_huyen}, {addr.tinh_thanh}
                </p>
              </div>
              <div className="flex gap-3 mt-3 pt-3 border-t border-slate-100">
                {addr.la_mac_dinh !== 1 && (
                  <button onClick={() => handleSetDefaultAddress(addr.id)} className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors">Thiết lập mặc định</button>
                )}
                <button 
                  onClick={() => {
                    setEditingAddress(addr);
                    setAddressForm({
                      nguoi_nhan: addr.nguoi_nhan, so_dien_thoai: addr.so_dien_thoai,
                      tinh_thanh: addr.tinh_thanh, quan_huyen: addr.quan_huyen,
                      phuong_xa: addr.phuong_xa, so_nha_ten_duong: addr.so_nha_ten_duong,
                      la_mac_dinh: addr.la_mac_dinh === 1
                    });
                    setShowAddressModal(true);
                  }}
                  className="text-xs font-medium text-blue-800 hover:underline transition-colors"
                >Cập nhật</button>
                {addr.la_mac_dinh !== 1 && (
                  <button onClick={() => setDeleteAddressId(addr.id)} className="text-xs font-medium text-red-500 hover:underline transition-colors">Xóa</button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-100 flex-1 flex flex-col items-center justify-center">
          <p className="text-slate-500 text-sm mb-3">Bạn chưa có địa chỉ nào.</p>
        </div>
      )}
    </div>
  );

  const renderOrderHistory = () => {
    const filteredOrders = orders.filter(o => orderFilter === 'all' || o.trang_thai === orderFilter);
    return (
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 md:mb-4 border-b border-slate-100 pb-4 md:pb-0">
          <h3 className="text-lg font-bold text-slate-800">Lịch sử Đơn hàng</h3>
          
          {/* Nút lọc cho Mobile */}
          <select 
            value={orderFilter}
            onChange={(e) => setOrderFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="md:hidden px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="1">Chờ xác nhận</option>
            <option value="2">Đang giao</option>
            <option value="3">Hoàn thành</option>
            <option value="4">Đã hủy</option>
          </select>
        </div>

        {/* Tab lọc cho Desktop */}
        <div className="hidden md:flex gap-2 pb-4 mb-2 border-b border-slate-100">
          {[{id: 'all', label: 'Tất cả'}, {id: 1, label: 'Chờ xác nhận'}, {id: 2, label: 'Đang giao'}, {id: 3, label: 'Hoàn thành'}, {id: 4, label: 'Đã hủy'}].map(f => (
            <button 
              key={f.id}
              onClick={() => setOrderFilter(f.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                orderFilter === f.id ? 'border-blue-800 text-blue-800' : 'border-transparent text-slate-600 hover:text-blue-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-slate-500 mb-4">Không có đơn hàng nào trong mục này.</p>
            {orderFilter === 'all' && (
              <Link to="/san-pham" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">Khám phá sản phẩm</Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div 
                key={order.id} 
                className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden cursor-pointer hover:border-blue-800 hover:shadow transition-all group"
                onClick={() => setSelectedOrder(order)}
              >
                {/* Header Card */}
                <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center gap-4 group-hover:bg-blue-50/30 transition-colors">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Mã đơn hàng</p>
                    <p className="font-bold text-slate-800">#{order.id.split('-')[0].toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Ngày đặt</p>
                    <p className="font-medium text-slate-800">
                      {new Date(order.thoi_gian_tao || order.ngay_dat).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                </div>
                
                {/* Danh sách SP (tối đa 3) */}
                <div className="p-4 space-y-3">
                  {order.items?.slice(0, 3).map((item) => (
                    <div key={item.san_pham_id} className="flex gap-4 items-center">
                      <img 
                        src={item.hinh_anh_url || "https://via.placeholder.com/150"} 
                        alt={item.ten} 
                        className="w-12 h-12 object-cover rounded-lg bg-slate-100 border border-slate-200"
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{item.ten}</h4>
                        {item.phan_loai && (
                          <p className="text-xs font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded inline-block w-fit mt-0.5">{item.phan_loai}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-0.5">SL: {item.so_luong}</p>
                      </div>
                      <div className="font-bold text-slate-700 text-sm">
                        {(item.gia_luc_mua || 0).toLocaleString('vi-VN')} ₫
                      </div>
                    </div>
                  ))}
                  {order.items?.length > 3 && (
                    <p className="text-sm text-center text-slate-500 font-medium py-1">
                      + {order.items.length - 3} sản phẩm khác
                    </p>
                  )}
                </div>

                {/* Footer Tổng tiền */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
                  <div className="flex justify-end">
                    {getStatusText(order.trang_thai)}
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/60">
                    <span className="text-slate-600 font-medium text-sm">Tổng tiền</span>
                    <span className="text-lg font-bold text-blue-700">{order.tong_tien.toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderWarranties = () => {
    const activeWarranties = warranties.filter(w => w.trang_thai_don_hang !== 4);
    return (
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-4">Sản phẩm Bảo hành</h3>
        {activeWarranties.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-slate-500 mb-4">Bạn chưa có sản phẩm nào trong diện bảo hành.</p>
            <Link to="/san-pham" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">Mua sắm ngay</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeWarranties.map((w) => {
              const ngayMua = new Date(w.ngay_mua);
              const ngayKichHoat = w.ngay_kich_hoat ? new Date(w.ngay_kich_hoat) : null;
              
              // Calculate expiration date if activated
              let ngayHetHan = null;
              let isValid = false;
              if (ngayKichHoat) {
                ngayHetHan = new Date(ngayKichHoat);
                ngayHetHan.setMonth(ngayHetHan.getMonth() + w.thoi_han_thang);
                isValid = ngayHetHan > new Date();
              }

              return (
                <div key={w.ma_bao_hanh} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow relative">
                  {/* Dấu hiệu trạng thái */}
                  <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-xs font-bold text-white shadow-sm
                    ${w.trang_thai_don_hang === 4 ? 'bg-red-500' : (ngayKichHoat ? (isValid ? 'bg-emerald-500' : 'bg-slate-400') : 'bg-amber-500')}
                  `}>
                    {w.trang_thai_don_hang === 4 ? 'Hủy' : (ngayKichHoat ? (isValid ? 'Đang bảo hành' : 'Hết hạn') : 'Chưa kích hoạt')}
                  </div>

                  <div className="flex gap-4 p-4">
                    <img 
                      src={w.hinh_anh_url ? (w.hinh_anh_url.startsWith('/uploads') ? `${API_URL}${w.hinh_anh_url}` : w.hinh_anh_url) : "https://via.placeholder.com/150"} 
                      alt={w.san_pham_ten} 
                      className="w-20 h-20 object-cover rounded-lg bg-slate-100 border border-slate-200"
                      onError={(e) => { e.target.src = '/placeholder.png'; e.target.onerror = null; }}
                    />
                    <div className="flex-1 min-w-0 pr-8">
                      <h4 className="font-bold text-slate-800 text-base line-clamp-1 truncate" title={w.san_pham_ten}>{w.san_pham_ten}</h4>
                      {w.phan_loai && (
                        <p className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block mt-1 mb-1 truncate max-w-full">{w.phan_loai}</p>
                      )}
                      
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-500">Mã BH:</span>
                          <span className="font-mono font-bold text-slate-800">{w.ma_bao_hanh}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-500">Mã ĐH:</span>
                          <span className="font-mono text-blue-700 font-bold hover:underline cursor-pointer" onClick={() => {
                            const order = orders.find(o => o.id === w.don_hang_id);
                            if (order) {
                              setSelectedOrder(order);
                            } else {
                              navigate('/orders');
                            }
                          }}>
                            #{w.don_hang_id.split('-')[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-slate-500">Thời hạn:</span>
                          <span className="font-medium text-slate-800">{w.thoi_han_thang} tháng</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hiển thị Yêu cầu bảo hành hiện có */}
                  {warrantyRequests.filter(req => req.bao_hanh_id === w.ma_bao_hanh).length > 0 && (
                    <div className="bg-blue-50/50 px-4 py-3 border-t border-blue-100/50">
                      <p className="text-xs font-bold text-blue-800 mb-2 uppercase tracking-wide">Lịch sử Yêu cầu bảo hành</p>
                      <div className="space-y-2">
                        {warrantyRequests.filter(req => req.bao_hanh_id === w.ma_bao_hanh).map(req => (
                          <div key={req.id} className="bg-white p-2 rounded border border-blue-100 text-sm">
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-xs text-slate-500">{new Date(req.thoi_gian_tao).toLocaleDateString('vi-VN')}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase
                                ${req.trang_thai === 1 ? 'bg-amber-100 text-amber-700' : 
                                  req.trang_thai === 2 ? 'bg-blue-100 text-blue-700' : 
                                  req.trang_thai === 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}
                              `}>
                                {req.trang_thai === 1 ? 'Chờ xử lý' : req.trang_thai === 2 ? 'Đang xử lý' : req.trang_thai === 3 ? 'Hoàn tất' : 'Từ chối'}
                              </span>
                            </div>
                            <p className="text-slate-700"><span className="font-medium">Nội dung:</span> {req.ghi_chu_khach_hang || 'Không có ghi chú'}</p>
                            {req.ghi_chu_admin && (
                              <div className="mt-1 p-1.5 bg-slate-50 rounded text-xs border border-slate-100">
                                <span className="font-semibold text-slate-700">Phản hồi:</span> <span className="text-slate-600">{req.ghi_chu_admin}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 text-sm">
                    {ngayKichHoat ? (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">Hết hạn vào:</span>
                          <span className={`font-bold ${isValid ? 'text-emerald-600' : 'text-slate-500'}`}>
                            {ngayHetHan.toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        
                        {isValid && (
                          <div className="mt-3 text-right">
                            <button 
                              onClick={() => setSelectedWarranty(w.ma_bao_hanh)}
                              className="text-xs font-medium bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
                            >
                              Yêu cầu bảo hành
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-amber-600 font-medium text-center italic text-xs">
                        Bảo hành sẽ kích hoạt khi đơn hàng hoàn tất.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderEditProfile = () => (
    <div className="p-6 md:p-8 animate-fade-in">
      <div className="flex gap-8 border-b border-slate-100 mb-6">
        <button 
          onClick={() => setEditTab('profile')}
          className={`pb-4 font-medium text-base transition-colors border-b-2 ${editTab === 'profile' ? 'border-blue-800 text-blue-800' : 'border-transparent text-slate-500 hover:text-blue-800'}`}
        >
          Cập nhật hồ sơ
        </button>
        <button 
          onClick={() => setEditTab('password')}
          className={`pb-4 font-medium text-base transition-colors border-b-2 ${editTab === 'password' ? 'border-blue-800 text-blue-800' : 'border-transparent text-slate-500 hover:text-blue-800'}`}
        >
          Đổi mật khẩu
        </button>
      </div>

      {editTab === 'profile' ? (
        <form onSubmit={handleUpdateProfile} className="space-y-4 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại (Không thể đổi)</label>
            <input type="text" value={user.so_dien_thoai || ''} disabled className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Họ tên *</label>
            <input type="text" value={hoTen} onChange={e => setHoTen(e.target.value)} required className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
          </div>
          <div className="flex items-center gap-4 pt-2">
            <button type="submit" disabled={updatingProfile} className="px-6 py-2.5 bg-blue-800 hover:bg-blue-900 text-white font-medium rounded transition-colors shadow-sm">
              {updatingProfile ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
            {profileMsg && <span className="text-sm font-medium text-blue-600">{profileMsg}</span>}
          </div>
        </form>
      ) : (
        <form onSubmit={handleChangePassword} className="space-y-4 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu hiện tại *</label>
            <input type="password" value={passwords.currentPassword} onChange={e => setPasswords({...passwords, currentPassword: e.target.value})} required className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu mới *</label>
            <input type="password" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} required className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500" />
          </div>
          <div className="flex items-center gap-4 pt-2">
            <button type="submit" disabled={updatingPass} className="px-6 py-2.5 bg-blue-800 hover:bg-blue-900 text-white font-medium rounded transition-colors shadow-sm">
              {updatingPass ? 'Đang xử lý...' : 'Đổi Mật Khẩu'}
            </button>
            {passMsg && <span className="text-sm font-medium text-emerald-600">{passMsg}</span>}
          </div>
        </form>
      )}
    </div>
  );

  return (
    <div className="bg-slate-50 min-h-[80vh] py-6 px-4 md:px-6 rounded-2xl">
      <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row gap-6 md:gap-8">
          
          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0">
            {/* Shopee Avatar Area */}
            <div className="flex items-center gap-4 py-4 mb-4 border-b border-slate-200">
              <div className="w-12 h-12 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xl font-bold shrink-0 shadow-sm border border-blue-200">
                {user.ho_ten ? user.ho_ten.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 truncate text-sm">{user.username || user.ho_ten}</h3>
                <button onClick={() => setActiveTab('edit')} className="text-xs text-slate-500 hover:text-blue-800 flex items-center gap-1 mt-0.5 font-medium transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  Sửa Hồ Sơ
                </button>
              </div>
            </div>

            {/* Shopee Menu Links */}
            <div className="space-y-1">
              <details className="group">
                <summary className="font-semibold text-slate-800 flex items-center justify-between gap-2 mb-2 px-2 cursor-pointer select-none">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    Tài khoản của tôi
                  </div>
                  <svg className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </summary>
                <div className="pl-9 space-y-3 pb-3 mt-1">
                  <button onClick={() => setActiveTab('info')} className={`block text-sm text-left w-full hover:text-blue-800 transition-colors ${activeTab === 'info' ? 'text-blue-800 font-medium' : 'text-slate-600'}`}>Hồ sơ</button>
                  <button onClick={() => setActiveTab('addresses')} className={`block text-sm text-left w-full hover:text-blue-800 transition-colors ${activeTab === 'addresses' ? 'text-blue-800 font-medium' : 'text-slate-600'}`}>Địa chỉ</button>
                  <button onClick={() => setActiveTab('edit')} className={`block text-sm text-left w-full hover:text-blue-800 transition-colors ${activeTab === 'edit' ? 'text-blue-800 font-medium' : 'text-slate-600'}`}>Đổi mật khẩu</button>
                </div>
              </details>

              <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-2 px-2 py-2 mt-2 rounded transition-colors ${activeTab === 'orders' ? 'text-blue-800 font-semibold' : 'text-slate-800 font-semibold hover:text-blue-800'}`}>
                <svg className="w-5 h-5 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                Đơn Mua
              </button>

              <button onClick={() => setActiveTab('warranties')} className={`w-full flex items-center gap-2 px-2 py-2 mt-2 rounded transition-colors ${activeTab === 'warranties' ? 'text-blue-800 font-semibold' : 'text-slate-800 font-semibold hover:text-blue-800'}`}>
                <svg className="w-5 h-5 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                Bảo Hành
              </button>
              
              <button 
                onClick={() => {
                  localStorage.removeItem("token");
                  navigate("/login");
                }}
                className="w-full flex items-center gap-2 px-2 py-2 mt-4 text-red-600 hover:bg-red-50 rounded transition-colors font-semibold"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                Đăng xuất
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-w-0 bg-white rounded shadow-sm border border-slate-200">
            {activeTab === 'info' && renderProfileInfo()}
            {activeTab === 'orders' && renderOrderHistory()}
            {activeTab === 'warranties' && renderWarranties()}
            {activeTab === 'addresses' && renderAddresses()}
            {activeTab === 'edit' && renderEditProfile()}
          </div>
        </div>
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()}>
            <div className="p-4 md:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Chi tiết Đơn hàng</h2>
              <div className="font-bold text-slate-800 uppercase bg-white px-3 py-1 rounded-lg border border-slate-200">
                #{selectedOrder.id.split('-')[0]}
              </div>
            </div>

            <div className="p-4 md:p-6 overflow-y-auto space-y-6">
              <div className="flex flex-wrap gap-4 items-center justify-between p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <div>
                  <p className="text-sm text-blue-600 font-medium mb-1">Trạng thái hiện tại</p>
                  {getStatusText(selectedOrder.trang_thai)}
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500 mb-1">Ngày đặt hàng</p>
                  <p className="font-bold text-slate-800">{new Date(selectedOrder.thoi_gian_tao || selectedOrder.ngay_dat).toLocaleString('vi-VN')}</p>
                </div>
              </div>

              {/* Thông tin nhận hàng */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-2 text-sm uppercase">Thông tin nhận hàng</h3>
                <div className="space-y-1.5 text-sm text-slate-600">
                  <p><span className="font-semibold text-slate-700">Người nhận:</span> {selectedOrder.nguoi_nhan || user?.ho_ten || 'N/A'}</p>
                  <p><span className="font-semibold text-slate-700">Số điện thoại:</span> {selectedOrder.so_dien_thoai || user?.so_dien_thoai || 'N/A'}</p>
                  <p><span className="font-semibold text-slate-700">Địa chỉ giao hàng:</span> {[selectedOrder.so_nha_ten_duong, selectedOrder.phuong_xa, selectedOrder.quan_huyen, selectedOrder.tinh_thanh].filter(Boolean).join(', ') || 'Chưa cập nhật'}</p>
                </div>
              </div>

              <div>
                <h3 className="font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2">Danh sách sản phẩm</h3>
                <div className="space-y-4">
                  {selectedOrder.items?.map(item => (
                    <div key={item.san_pham_id} className="flex gap-4 items-center">
                      <img src={item.hinh_anh_url || "https://via.placeholder.com/150"} className="w-16 h-16 object-cover rounded-lg border border-slate-200" />
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800 text-sm">{item.ten}</h4>
                        {item.phan_loai && (
                          <p className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded inline-block w-fit mt-1">{item.phan_loai}</p>
                        )}
                        <div className="text-sm text-slate-500 flex gap-4 mt-1">
                          <span>Đơn giá: {(item.gia_luc_mua || 0).toLocaleString('vi-VN')} ₫</span>
                          <span>SL: <b className="text-slate-700">{item.so_luong}</b></span>
                        </div>
                      </div>
                      <div className="font-bold text-slate-800">
                        {((item.gia_luc_mua || 0) * item.so_luong).toLocaleString('vi-VN')} ₫
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(() => {
                const subTotal = selectedOrder.items?.reduce((sum, item) => sum + (item.gia_luc_mua || 0) * item.so_luong, 0) || 0;
                const discount = subTotal > selectedOrder.tong_tien ? subTotal - selectedOrder.tong_tien : 0;
                const paymentMethod = selectedOrder.phuong_thuc_thanh_toan === 2 ? 'Chuyển khoản' : selectedOrder.phuong_thuc_thanh_toan === 3 ? 'Thẻ tín dụng' : 'Thanh toán khi nhận hàng (COD)';
                const isPaid = selectedOrder.trang_thai === 3 || selectedOrder.phuong_thuc_thanh_toan > 1;

                return (
                  <div>
                    <h3 className="font-bold text-slate-800 mb-3 border-b border-slate-100 pb-2">Thông tin thanh toán</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Giá ban đầu</span>
                        <span className="font-medium text-slate-800">{subTotal.toLocaleString('vi-VN')} ₫</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Số tiền giảm giá</span>
                          <span className="font-medium text-emerald-600">- {discount.toLocaleString('vi-VN')} ₫</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-500">Phương thức thanh toán</span>
                        <span className="font-medium text-slate-800">{paymentMethod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Trạng thái thanh toán</span>
                        <span className={`font-medium ${isPaid ? 'text-green-600' : 'text-amber-600'}`}>
                          {isPaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                        </span>
                      </div>
                      <div className="flex justify-between pt-3 border-t border-slate-100 mt-2">
                        <span className="font-bold text-slate-800 text-base">Tổng cộng</span>
                        <span className="font-bold text-blue-700 text-xl">{selectedOrder.tong_tien.toLocaleString('vi-VN')} ₫</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
            
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button onClick={() => setIsInvoiceOpen(true)} className="px-6 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                Xem hóa đơn
              </button>
              <button onClick={() => setSelectedOrder(null)} className="px-6 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors font-medium">
                Đóng lại
              </button>
            </div>
          </div>
        </div>
      )}

      {isInvoiceOpen && selectedOrder && (
        <InvoiceModal isOpen={true} order={selectedOrder} onClose={() => setIsInvoiceOpen(false)} />
      )}

      {/* Address Form Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowAddressModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-4 md:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">{editingAddress ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}</h2>
              <button onClick={() => setShowAddressModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <form onSubmit={handleSaveAddress} className="p-4 md:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Họ và tên</label>
                  <input type="text" required value={addressForm.nguoi_nhan} onChange={e => setAddressForm({...addressForm, nguoi_nhan: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Nhập họ tên" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Số điện thoại</label>
                  <input type="tel" required value={addressForm.so_dien_thoai} onChange={e => setAddressForm({...addressForm, so_dien_thoai: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Số điện thoại" />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tỉnh/Thành phố</label>
                  <select 
                    required 
                    value={addressForm.tinh_thanh} 
                    onChange={e => setAddressForm({...addressForm, tinh_thanh: e.target.value, quan_huyen: ''})} 
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none bg-white"
                  >
                    <option value="">-- Chọn Tỉnh / Thành phố --</option>
                    {VIETNAM_PROVINCES.map(p => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Quận/Huyện</label>
                  <select 
                    required 
                    value={addressForm.quan_huyen} 
                    onChange={e => setAddressForm({...addressForm, quan_huyen: e.target.value})} 
                    disabled={!addressForm.tinh_thanh}
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none bg-white disabled:bg-slate-100"
                  >
                    <option value="">-- Chọn Quận / Huyện / TP --</option>
                    {availableDistricts.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phường/Xã</label>
                <input type="text" required value={addressForm.phuong_xa} onChange={e => setAddressForm({...addressForm, phuong_xa: e.target.value})} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none" placeholder="Phường/Xã" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Địa chỉ cụ thể</label>
                <textarea required value={addressForm.so_nha_ten_duong} onChange={e => setAddressForm({...addressForm, so_nha_ten_duong: e.target.value})} rows="2" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-[#1e3a8a] focus:border-[#1e3a8a] outline-none" placeholder="Số nhà, Tên đường..."></textarea>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input type="checkbox" id="la_mac_dinh" checked={addressForm.la_mac_dinh} onChange={e => setAddressForm({...addressForm, la_mac_dinh: e.target.checked})} className="w-4 h-4 text-[#1e3a8a] rounded border-slate-300 focus:ring-[#1e3a8a]" />
                <label htmlFor="la_mac_dinh" className="text-sm text-slate-700 font-medium cursor-pointer">Đặt làm địa chỉ mặc định</label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddressModal(false)} className="px-5 py-2.5 rounded-lg text-slate-600 font-medium hover:bg-slate-100 transition-colors">Hủy</button>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#1e3a8a] text-white font-medium hover:bg-[#172e6e] transition-colors shadow-sm">
                  {editingAddress ? 'Lưu thay đổi' : 'Hoàn thành'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xác Nhận Xóa Địa Chỉ */}
      {deleteAddressId && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-fade-in-up">
            <div className="p-6">
              <h3 className="text-lg font-bold text-[#1e3a8a] mb-2">Xác nhận xóa</h3>
              <p className="text-sm text-slate-600 mb-6">Bạn có chắc chắn muốn xóa địa chỉ này? Hành động này không thể hoàn tác.</p>
              <div className="flex gap-3 justify-end">
                <button 
                  onClick={() => setDeleteAddressId(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleDeleteAddress}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                >
                  Đồng ý xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Warranty Request Modal */}
      {selectedWarranty && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedWarranty(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">Yêu cầu bảo hành</h3>
              <button onClick={() => setSelectedWarranty(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-600 mb-4">
                Vui lòng mô tả chi tiết vấn đề bạn đang gặp phải. Bạn có thể đính kèm hình ảnh (không bắt buộc).
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả vấn đề</label>
                  <textarea 
                    value={warrantyNote}
                    onChange={(e) => setWarrantyNote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 min-h-[100px]"
                    placeholder="VD: Chân ghế bị lỏng, kêu cọt kẹt..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Hình ảnh đính kèm (Tùy chọn)</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={(e) => setWarrantyImage(e.target.files[0])}
                    className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {warrantyImage && (
                    <p className="mt-2 text-xs text-slate-500">Đã chọn: {warrantyImage.name}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedWarranty(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={async () => {
                    if (!warrantyNote.trim() && !warrantyImage) {
                      alert('Vui lòng nhập mô tả hoặc đính kèm hình ảnh.');
                      return;
                    }
                    setSubmittingWarranty(true);
                    try {
                      let hinh_anh_url = '';
                      if (warrantyImage) {
                        const formData = new FormData();
                        formData.append('file', warrantyImage);
                        const uploadRes = await fetch(`${API_URL}/api/upload/customer`, {
                          method: 'POST',
                          headers: { 'Authorization': `Bearer ${token}` },
                          body: formData
                        });
                        if (uploadRes.ok) {
                          const uploadData = await uploadRes.json();
                          hinh_anh_url = uploadData.url;
                        } else {
                          throw new Error('Lỗi tải ảnh lên');
                        }
                      }

                      const res = await fetch(`${API_URL}/api/warranties/requests`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify({
                          bao_hanh_id: selectedWarranty,
                          ghi_chu: warrantyNote,
                          hinh_anh_url
                        })
                      });

                      if (res.ok) {
                        alert('Gửi yêu cầu bảo hành thành công!');
                        setSelectedWarranty(null);
                        setWarrantyNote('');
                        setWarrantyImage(null);
                        const resReqs = await fetch(`${API_URL}/api/warranties/my-requests`, {
                          headers: { 'Authorization': `Bearer ${token}` }
                        });
                        if (resReqs.ok) setWarrantyRequests(await resReqs.json());
                      } else {
                        throw new Error('Không thể gửi yêu cầu');
                      }
                    } catch (error) {
                      console.error('Lỗi gửi YCBH:', error);
                      alert('Lỗi: ' + error.message);
                    } finally {
                      setSubmittingWarranty(false);
                    }
                  }}
                  disabled={submittingWarranty}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {submittingWarranty ? 'Đang gửi...' : 'Gửi yêu cầu'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
