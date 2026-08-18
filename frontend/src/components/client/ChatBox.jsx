import { useState, useEffect, useRef } from 'react';
import { API_URL } from '../../config';
import { formatVNTime } from '../../lib/utils';

export default function ChatBox({ compact = false, onClose }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const token = localStorage.getItem('token');

  const fetchMessages = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/chat/my-messages`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error('Lỗi tải tin nhắn của bạn:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 8000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !token) return;

    const content = inputText.trim();
    setInputText('');

    try {
      const res = await fetch(`${API_URL}/api/chat/my-messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ noi_dung: content })
      });
      if (res.ok) {
        fetchMessages();
      }
    } catch (err) {
      console.error('Lỗi gửi tin nhắn cho Admin:', err);
    }
  };

  const renderMessageCard = (msg) => {
    const isMe = msg.nguoi_gui_id !== 'ADMIN' && msg.nguoi_gui_id !== 'SYSTEM';

    if (msg.loai_tin_nhan === 'ORDER' && msg.extra) {
      const { don_hang_id, tong_tien, trang_thai } = msg.extra;
      const sttText = trang_thai === 4 ? 'Đã hủy' : trang_thai === 3 ? 'Hoàn tất' : trang_thai === 2 ? 'Đang giao' : 'Chờ xác nhận';
      const sttColor = trang_thai === 4 ? 'bg-red-100 text-red-700 border-red-200' : trang_thai === 3 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-blue-100 text-blue-700 border-blue-200';

      return (
        <div className="my-2.5 mx-auto w-full max-w-sm bg-gradient-to-br from-amber-50 to-orange-50/60 border border-amber-200/80 rounded-2xl p-3.5 shadow-xs">
          <div className="flex items-center justify-between border-b border-amber-200/60 pb-2 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-amber-900 text-xs">
              <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              ĐƠN HÀNG #{don_hang_id ? don_hang_id.split('-')[0].toUpperCase() : ''}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${sttColor}`}>
              {sttText}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-700 mb-1">{msg.noi_dung}</p>
          {tong_tien && (
            <p className="text-xs text-slate-600">
              Tổng thanh toán: <span className="font-bold text-slate-800">{Number(tong_tien).toLocaleString('vi-VN')} đ</span>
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
      const sttColor = trang_thai === 4 ? 'bg-red-100 text-red-700 border-red-200' : trang_thai === 3 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : trang_thai === 2 ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-amber-100 text-amber-700 border-amber-200';

      return (
        <div className="my-2.5 mx-auto w-full max-w-sm bg-gradient-to-br from-blue-50 to-indigo-50/60 border border-blue-200/80 rounded-2xl p-3.5 shadow-xs">
          <div className="flex items-center justify-between border-b border-blue-200/60 pb-2 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-blue-900 text-xs">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              BẢO HÀNH {bao_hanh_id}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${sttColor}`}>
              {sttText}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-800 mb-1">{msg.noi_dung}</p>
          {san_pham_ten && (
            <p className="text-xs text-slate-600 mb-1">
              Sản phẩm: <span className="font-medium text-slate-800">{san_pham_ten}</span>
            </p>
          )}
          {ghi_chu && (
            <div className="bg-white/90 p-2 rounded-lg border border-blue-100 text-xs text-slate-700 my-1.5">
              <span className="font-semibold text-slate-500">Ghi chú:</span> {ghi_chu}
            </div>
          )}
          {hinh_anh_url && (
            <div className="mt-2">
              <img 
                src={hinh_anh_url.startsWith('/uploads') ? `${API_URL}${hinh_anh_url}` : hinh_anh_url} 
                alt="Ảnh bảo hành"
                className="max-h-28 rounded-lg object-contain bg-white border border-slate-200"
              />
            </div>
          )}
          <span className="text-[10px] text-slate-400 block mt-2 text-right">
            {formatVNTime(msg.thoi_gian_tao)}
          </span>
        </div>
      );
    }

    return (
      <div 
        key={msg.id} 
        className={`flex flex-col mb-2.5 ${isMe ? 'items-end' : 'items-start'}`}
      >
        <span className="text-[11px] font-bold text-slate-500 mb-0.5 px-1">
          {isMe ? 'Bạn' : 'Admin hỗ trợ'}
        </span>
        <div 
          className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
            isMe 
              ? 'bg-blue-600 text-white rounded-br-xs' 
              : 'bg-white text-slate-800 rounded-bl-xs border border-slate-200/80 shadow-sm'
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

  if (!token) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
        Vui lòng đăng nhập để trao đổi tin nhắn với Admin.
      </div>
    );
  }

  return (
    <div className={`flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${compact ? 'h-[480px]' : 'h-[600px]'}`}>
      {/* Header */}
      <div className="p-4 bg-[#2546a1] text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold">
            💬
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base">Hỗ trợ Khách hàng & Bảo hành</h3>
            <p className="text-[11px] text-blue-100">Luôn sẵn sàng hỗ trợ trực tiếp từ Admin</p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-white"
            title="Đóng"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
      </div>

      {/* Body messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-slate-400 text-xs sm:text-sm py-12">
            <p className="mb-2">👋 Xin chào! Bạn cần Admin hỗ trợ gì không?</p>
            <p className="text-slate-500">Thông tin đơn hàng và yêu cầu bảo hành của bạn cũng sẽ được tự động đồng bộ tại đây.</p>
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

      {/* Footer input */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
        <input 
          type="text"
          placeholder="Nhập tin nhắn cho Admin..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 px-3.5 py-2.5 bg-slate-100 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
        />
        <button 
          type="submit"
          disabled={!inputText.trim()}
          className="px-4 py-2.5 bg-blue-600 text-white font-bold text-xs sm:text-sm rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-1.5 shrink-0"
        >
          <span>Gửi</span>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </form>
    </div>
  );
}
