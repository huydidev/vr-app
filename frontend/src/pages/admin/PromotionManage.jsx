import { useState } from "react";

export default function PromotionManage() {
  const [promotions] = useState([
    { id: 'KM01', ma_code: 'SUMMER26', giam_gia: 15, ngay_het_han: '2026-08-31' },
    { id: 'KM02', ma_code: 'NEWUSER50', giam_gia: 50, ngay_het_han: '2026-12-31' },
  ]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Khuyến mãi & Marketing</h1>
          <p className="text-slate-500 mt-1 font-medium">Quản lý mã giảm giá và các chương trình ưu đãi</p>
        </div>
        <button className="px-5 py-2.5 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-all shadow-sm">
          + Thêm Khuyến mãi
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Mã giảm giá (Code)</th>
                <th className="px-6 py-4 font-semibold">Phần trăm giảm (%)</th>
                <th className="px-6 py-4 font-semibold">Ngày hết hạn</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {promotions.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có mã khuyến mãi nào
                  </td>
                </tr>
              ) : (
                promotions.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-blue-600">{p.ma_code}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{p.giam_gia}%</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(p.ngay_het_han).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors mr-2">✏️</button>
                      <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors">🗑️</button>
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
