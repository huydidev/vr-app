import React, { useRef } from 'react';
import { createPortal } from 'react-dom';

const InvoiceModal = ({ isOpen, onClose, order }) => {
  const printRef = useRef(null);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    const printContent = printRef.current;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>In Hóa Đơn - ${order.id}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              @page { size: A4; margin: 15mm; }
            }
          </style>
        </head>
        <body class="bg-white">
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 800);
  };

  const orderDate = new Date(order.thoi_gian_tao || Date.now());
  const day = orderDate.getDate().toString().padStart(2, '0');
  const month = (orderDate.getMonth() + 1).toString().padStart(2, '0');
  const year = orderDate.getFullYear();
  const shortId = order.id ? order.id.split('-')[0].toUpperCase() : '0000001';

  return createPortal(
    <div className="fixed inset-0 bg-black/60 z-[99999] flex justify-center items-start overflow-y-auto py-10 px-4">
      <div className="bg-white max-w-[800px] w-full rounded-xl shadow-2xl relative flex flex-col">
        {/* Modal Toolbar */}
        <div className="flex justify-between items-center p-4 border-b bg-slate-50 sticky top-0 z-10 rounded-t-xl">
          <h2 className="text-lg font-bold text-slate-800">Xem Hóa Đơn</h2>
          <div className="flex gap-2">
            <button 
              onClick={handlePrint}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              In Hóa Đơn
            </button>
            <button 
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>

        {/* Bản in Hóa Đơn */}
        <div className="p-8 bg-white overflow-x-auto" ref={printRef}>
          <div className="min-w-[700px] font-sans" style={{ color: '#e11d48' }}>
            
            {/* Header */}
            <div className="flex justify-between items-start mb-6 border-b-2" style={{ borderColor: '#e11d48', paddingBottom: '16px' }}>
              <div className="flex gap-4 items-center">
                <div className="text-4xl font-black italic tracking-tighter" style={{ color: '#e11d48' }}>
                  VR<span className="text-3xl">-STORE</span>
                </div>
              </div>
              <div className="text-center font-medium text-sm leading-tight">
                <h1 className="text-2xl font-bold mb-1 uppercase">HỆ THỐNG VR-STORE</h1>
                <p>Địa chỉ: Hệ thống trải nghiệm Nội thất VR toàn quốc</p>
                <p>ĐT: 0909.123.456 - 0988.789.012</p>
                <p className="mt-1 text-xs">CHUYÊN CUNG CẤP SẢN PHẨM NỘI THẤT CAO CẤP</p>
                <p className="text-xs">BẢO HÀNH CHÍNH HÃNG - GIAO HÀNG TẬN NƠI</p>
              </div>
            </div>

            {/* Title */}
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold uppercase tracking-wider mb-2">HÓA ĐƠN BÁN HÀNG</h2>
              <p className="italic font-medium">Ngày {day} tháng {month} năm {year}</p>
              <p className="text-xl font-medium mt-1">Số: <span className="font-bold">{shortId}</span></p>
            </div>

            {/* Info */}
            <div className="space-y-3 mb-6 font-medium text-[15px] leading-relaxed">
              <div className="flex items-end">
                <span className="whitespace-nowrap mr-2">Khách hàng:</span>
                <span className="flex-1 border-b border-dashed" style={{ borderColor: '#e11d48' }}>{order.nguoi_nhan || order.ten_nguoi_dung || 'Khách lẻ'}</span>
              </div>
              <div className="flex items-end gap-4">
                <div className="flex items-end flex-[2]">
                  <span className="whitespace-nowrap mr-2">Địa chỉ:</span>
                  <span className="flex-1 border-b border-dashed" style={{ borderColor: '#e11d48' }}>{[order.so_nha_ten_duong, order.phuong_xa, order.quan_huyen, order.tinh_thanh].filter(Boolean).join(', ')}</span>
                </div>
                <div className="flex items-end flex-1">
                  <span className="whitespace-nowrap mr-2">Điện thoại:</span>
                  <span className="flex-1 border-b border-dashed" style={{ borderColor: '#e11d48' }}>{order.so_dien_thoai || ''}</span>
                </div>
              </div>
            </div>

            {/* Table */}
            <table className="w-full mb-6 border-collapse text-[15px] font-medium" style={{ border: '2px solid #e11d48' }}>
              <thead>
                <tr className="bg-red-50/50" style={{ borderBottom: '2px solid #e11d48' }}>
                  <th className="py-2 px-1 text-center border-r" style={{ borderColor: '#e11d48', width: '50px' }}>STT</th>
                  <th className="py-2 px-3 text-center border-r" style={{ borderColor: '#e11d48' }}>TÊN HÀNG & QUY CÁCH</th>
                  <th className="py-2 px-2 text-center border-r" style={{ borderColor: '#e11d48', width: '80px' }}>ĐVT</th>
                  <th className="py-2 px-2 text-center border-r" style={{ borderColor: '#e11d48', width: '80px' }}>S.LƯỢNG</th>
                  <th className="py-2 px-3 text-center border-r" style={{ borderColor: '#e11d48', width: '120px' }}>ĐƠN GIÁ</th>
                  <th className="py-2 px-3 text-center" style={{ width: '130px' }}>THÀNH TIỀN</th>
                </tr>
              </thead>
              <tbody>
                {(order.items || order.chi_tiet || []).map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px dashed #e11d48' }}>
                    <td className="py-2.5 px-1 text-center border-r" style={{ borderColor: '#e11d48' }}>{idx + 1}</td>
                    <td className="py-2.5 px-3 border-r" style={{ borderColor: '#e11d48' }}>
                      {item.ten || item.san_pham_ten} {item.phan_loai ? `(${item.phan_loai})` : ''}
                    </td>
                    <td className="py-2.5 px-2 text-center border-r" style={{ borderColor: '#e11d48' }}>Cái</td>
                    <td className="py-2.5 px-2 text-center border-r" style={{ borderColor: '#e11d48' }}>{item.so_luong || 1}</td>
                    <td className="py-2.5 px-3 text-right border-r" style={{ borderColor: '#e11d48' }}>{(item.gia || item.gia_luc_mua || item.gia_ban || 0).toLocaleString('vi-VN')}</td>
                    <td className="py-2.5 px-3 text-right">
                      {((item.gia || item.gia_luc_mua || item.gia_ban || 0) * (item.so_luong || 1)).toLocaleString('vi-VN')}
                    </td>
                  </tr>
                ))}
                {(() => {
                  const items = order.items || order.chi_tiet || [];
                  const subTotal = items.reduce((sum, item) => sum + (item.gia || item.gia_luc_mua || item.gia_ban || 0) * (item.so_luong || 1), 0);
                  const shipping = order.phi_van_chuyen || 0;
                  let discount = order.giam_gia || 0;
                  if (!order.giam_gia && (subTotal + shipping) > order.tong_tien) {
                     discount = (subTotal + shipping) - order.tong_tien;
                  }

                  return (
                    <>
                      <tr style={{ borderTop: '2px solid #e11d48' }}>
                        <td colSpan="5" className="py-2 px-3 text-right font-bold border-r" style={{ borderColor: '#e11d48' }}>Cộng tiền hàng:</td>
                        <td className="py-2 px-3 text-right font-bold">{subTotal.toLocaleString('vi-VN')}</td>
                      </tr>
                      {discount > 0 && (
                        <tr>
                          <td colSpan="5" className="py-1.5 px-3 text-right font-medium border-r" style={{ borderColor: '#e11d48' }}>Chiết khấu / Giảm giá:</td>
                          <td className="py-1.5 px-3 text-right font-medium text-red-600">- {discount.toLocaleString('vi-VN')}</td>
                        </tr>
                      )}
                      {shipping > 0 && (
                        <tr>
                          <td colSpan="5" className="py-1.5 px-3 text-right font-medium border-r" style={{ borderColor: '#e11d48' }}>Phí vận chuyển:</td>
                          <td className="py-1.5 px-3 text-right font-medium">{shipping.toLocaleString('vi-VN')}</td>
                        </tr>
                      )}
                      <tr style={{ borderTop: '2px dashed #e11d48' }}>
                        <td colSpan="5" className="py-2 px-3 text-right font-black text-lg border-r uppercase" style={{ borderColor: '#e11d48' }}>Tổng cộng thanh toán:</td>
                        <td className="py-2 px-3 text-right font-black text-lg text-red-600">{(order.tong_tien || 0).toLocaleString('vi-VN')}</td>
                      </tr>
                    </>
                  );
                })()}
              </tbody>
            </table>

            {/* Footer info */}
            <div className="space-y-2 mb-8 font-medium text-[15px]">
              <div className="flex items-start">
                <span className="whitespace-nowrap mr-2">Ghi chú:</span>
                <span className="flex-1 border-b border-dashed" style={{ borderColor: '#e11d48' }}>Cảm ơn quý khách đã tin tưởng và sử dụng sản phẩm.</span>
              </div>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-2 text-center mt-8 pb-16">
              <div>
                <p className="font-bold text-lg">Người mua hàng</p>
                <p className="italic text-sm">(Ký, ghi rõ họ tên)</p>
              </div>
              <div>
                <p className="font-bold text-lg">Người bán hàng</p>
                <p className="italic text-sm">(Ký, ghi rõ họ tên)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default InvoiceModal;
