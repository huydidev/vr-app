import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { API_URL } from '../../config';
import { formatVNTime } from '../../lib/utils';

export default function AdminChat() {
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState(false);
  const [search, setSearch] = useState('');
  const messagesEndRef = useRef(null);

  const token = localStorage.getItem('token');

  const fetchConversations = async () => {
    try {
      const res = await fetch(`${API_URL}/api/chat/conversations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách chat:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId, isSilent = false) => {
    if (!isSilent) setLoadingMsg(true);
    try {
      const res = await fetch(`${API_URL}/api/chat/conversations/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
        // Cập nhật lại số chưa đọc trong danh sách
        setConversations(prev => prev.map(c => c.nguoi_dung_id === userId ? { ...c, so_chua_doc: 0 } : c));
      }
    } catch (err) {
      console.error('Lỗi tải tin nhắn:', err);
    } finally {
      if (!isSilent) setLoadingMsg(false);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 8000); // Polling mỗi 8 giây
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (location.state?.userId && !selectedUser) {
      const targetUserId = location.state.userId;
      const found = conversations.find(c => c.nguoi_dung_id === targetUserId);
      if (found) {
        setSelectedUser(found);
      } else if (location.state.user && !loading) {
        const newUserChat = {
          nguoi_dung_id: location.state.user.nguoi_dung_id,
          ho_ten: location.state.user.ho_ten,
          so_dien_thoai: location.state.user.so_dien_thoai,
          so_chua_doc: 0,
          noi_dung: 'Bắt đầu cuộc trò chuyện'
        };
        setConversations(prev => [newUserChat, ...prev]);
        setSelectedUser(newUserChat);
      }
    }
  }, [conversations, location.state, selectedUser, loading]);

  useEffect(() => {
    if (selectedUser) {
      fetchMessages(selectedUser.nguoi_dung_id, false);
      const interval = setInterval(() => {
        fetchMessages(selectedUser.nguoi_dung_id, true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !selectedUser) return;

    const content = inputText.trim();
    setInputText('');

    try {
      const res = await fetch(`${API_URL}/api/chat/conversations/${selectedUser.nguoi_dung_id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ noi_dung: content })
      });
      if (res.ok) {
        fetchMessages(selectedUser.nguoi_dung_id);
        fetchConversations();
      }
    } catch (err) {
      console.error('Lỗi gửi tin nhắn:', err);
    }
  };

  const filteredConversations = conversations.filter(c => {
    const s = search.toLowerCase();
    return (
      (c.ho_ten || '').toLowerCase().includes(s) ||
      (c.so_dien_thoai || '').includes(s)
    );
  });

  const renderMessageCard = (msg) => {
    const isAdmin = msg.nguoi_gui_id === 'ADMIN';

    if (msg.loai_tin_nhan === 'ORDER' && msg.extra) {
      const { don_hang_id, tong_tien, trang_thai } = msg.extra;
      const sttText = trang_thai === 4 ? 'Đã hủy' : trang_thai === 3 ? 'Hoàn tất' : trang_thai === 2 ? 'Đang giao' : 'Chờ xác nhận';
      const sttColor = trang_thai === 4 ? 'bg-red-100 text-red-700' : trang_thai === 3 ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700';

      return (
        <div className="my-3 mx-auto w-full max-w-md bg-gradient-to-br from-amber-50 to-orange-50/40 border border-amber-200/80 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-amber-200/60 pb-2 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-amber-900 text-sm">
              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              ĐƠN HÀNG #{don_hang_id ? don_hang_id.split('-')[0].toUpperCase() : ''}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${sttColor}`}>
              {sttText}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-700 mb-1">{msg.noi_dung}</p>
          {tong_tien && (
            <p className="text-xs text-slate-500">
              Tổng tiền: <span className="font-bold text-slate-800">{Number(tong_tien).toLocaleString('vi-VN')} đ</span>
            </p>
          )}
          <span className="text-[10px] text-slate-400 block mt-2 text-right">
            {formatVNTime(msg.thoi_gian_tao)}
          </span>
        </div>
      );
    }

    if (msg.loai_tin_nhan === 'WARRANTY' && msg.extra) {
      const { bao_hanh_id, san_pham_ten, trang_thai, ghi_chu, hinh_anh_url } = msg.extra;
      const sttText = trang_thai === 4 ? 'Từ chối' : trang_thai === 3 ? 'Hoàn tất' : trang_thai === 2 ? 'Đang xử lý' : 'Chờ xử lý';
      const sttColor = trang_thai === 4 ? 'bg-red-100 text-red-700' : trang_thai === 3 ? 'bg-emerald-100 text-emerald-700' : trang_thai === 2 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';

      return (
        <div className="my-3 mx-auto w-full max-w-md bg-gradient-to-br from-blue-50 to-indigo-50/40 border border-blue-200/80 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-blue-200/60 pb-2 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-blue-900 text-sm">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              BẢO HÀNH {bao_hanh_id}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${sttColor}`}>
              {sttText}
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-800 mb-1">{msg.noi_dung}</p>
          {san_pham_ten && (
            <p className="text-xs text-slate-600 mb-1">
              Sản phẩm: <span className="font-medium text-slate-800">{san_pham_ten}</span>
            </p>
          )}
          {ghi_chu && (
            <div className="bg-white/80 p-2 rounded-lg border border-blue-100 text-xs text-slate-700 my-1.5">
              <span className="font-semibold text-slate-500">Ghi chú:</span> {ghi_chu}
            </div>
          )}
          {hinh_anh_url && (
            <div className="mt-2">
              <img 
                src={hinh_anh_url.startsWith('/uploads') ? `${API_URL}${hinh_anh_url}` : hinh_anh_url} 
                alt="Ảnh bảo hành"
                className="max-h-32 rounded-lg object-contain bg-white border border-slate-200"
              />
            </div>
          )}
          <span className="text-[10px] text-slate-400 block mt-2 text-right">
            {formatVNTime(msg.thoi_gian_tao)}
          </span>
        </div>
      );
    }

    // Tin nhắn text thông thường
    return (
      <div 
        key={msg.id} 
        className={`flex flex-col mb-3 ${isAdmin ? 'items-end' : 'items-start'}`}
      >
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-xs font-bold text-slate-500">
            {isAdmin ? 'Admin (Bạn)' : selectedUser?.ho_ten || 'Khách hàng'}
          </span>
        </div>
        <div 
          className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isAdmin 
              ? 'bg-blue-600 text-white rounded-br-xs' 
              : 'bg-slate-100 text-slate-800 rounded-bl-xs border border-slate-200/60'
          }`}
        >
          {msg.noi_dung}
        </div>
        <span className="text-[10px] text-slate-400 mt-1 px-1">
          {formatVNTime(msg.thoi_gian_tao, { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto w-full relative -mt-2 md:-mt-4 h-[calc(100vh-100px)] flex flex-col">
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 flex overflow-hidden">
        {/* Sidebar Danh sách Khách hàng */}
        <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50/50">
          <div className="p-4 border-b border-slate-200">
            <div className="relative">
              <input 
                type="text"
                placeholder="Tìm khách hàng, SĐT..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-8 text-center text-slate-500 text-sm">Đang tải danh sách...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">Không có khách hàng nào</div>
            ) : (
              filteredConversations.map(c => {
                const isSelected = selectedUser?.nguoi_dung_id === c.nguoi_dung_id;
                return (
                  <div 
                    key={c.nguoi_dung_id}
                    onClick={() => setSelectedUser(c)}
                    className={`p-4 cursor-pointer transition-colors flex items-center gap-3 ${
                      isSelected ? 'bg-blue-50/80 border-r-4 border-blue-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center text-base shrink-0">
                      {(c.ho_ten || 'K')[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <p className="font-bold text-slate-800 text-sm truncate">{c.ho_ten || c.so_dien_thoai || 'Khách hàng'}</p>
                        {c.so_chua_doc > 0 && (
                          <span className="w-5 h-5 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center shrink-0">
                            {c.so_chua_doc}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">{c.tin_nhan_cuoi || 'Chưa có tin nhắn'}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Cột Chat chính */}
        <div className="flex-1 flex flex-col bg-white">
          {selectedUser ? (
            <>
              {/* Header chat */}
              <div className="p-4 border-b border-slate-200 bg-slate-50/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-base">
                    {(selectedUser.ho_ten || 'K')[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{selectedUser.ho_ten || selectedUser.so_dien_thoai || 'Khách hàng'}</h3>
                    <p className="text-xs text-slate-500">{selectedUser.so_dien_thoai || 'Khách hàng'}</p>
                  </div>
                </div>
              </div>

              {/* Danh sách tin nhắn */}
              <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                {loadingMsg ? (
                  <div className="flex justify-center items-center h-full">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-slate-400 text-sm py-12">
                    Chưa có cuộc trò chuyện nào với khách hàng này.
                  </div>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id}>
                      {renderMessageCard(msg)}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input gửi tin nhắn */}
              <form onSubmit={handleSend} className="p-4 border-t border-slate-200 bg-white flex items-center gap-3">
                <input 
                  type="text"
                  placeholder="Nhập tin nhắn phản hồi cho khách hàng..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 px-4 py-3 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white border border-transparent focus:border-slate-300 transition-all"
                />
                <button 
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-6 py-3 bg-[#1e3a8a] text-white font-bold text-sm rounded-xl hover:bg-[#172e6e] transition-colors disabled:opacity-50 shadow-sm flex items-center gap-2"
                >
                  Gửi
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
              </div>
              <p className="font-semibold text-slate-600 mb-1">Chọn khách hàng</p>
              <p className="text-sm">Chọn một đoạn chat bên trái để xem lịch sử và trao đổi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
