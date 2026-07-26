import { useState } from "react";

export default function CMSManage() {
  const [posts] = useState([
    { id: 'BV01', tieu_de: 'Xu hướng nội thất 2026', danh_muc: 'Blog', thoi_gian_tao: '2026-07-20T10:00:00Z' },
    { id: 'BV02', tieu_de: 'Chính sách bảo hành & Đổi trả', danh_muc: 'Chính sách', thoi_gian_tao: '2026-06-15T08:30:00Z' },
  ]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Nội dung (CMS)</h1>
          <p className="text-slate-500 mt-1 font-medium">Quản lý bài viết, trang giới thiệu và chính sách</p>
        </div>
        <button className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-sm shadow-blue-600/20 active:scale-[0.98]">
          + Thêm Bài viết
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Mã Bài Viết</th>
                <th className="px-6 py-4 font-semibold">Tiêu đề</th>
                <th className="px-6 py-4 font-semibold">Danh mục</th>
                <th className="px-6 py-4 font-semibold">Ngày tạo</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500 font-medium">
                    Chưa có bài viết nào
                  </td>
                </tr>
              ) : (
                posts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-500">{p.id}</td>
                    <td className="px-6 py-4 font-bold text-slate-900">{p.tieu_de}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold border border-purple-100">
                        {p.danh_muc}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(p.thoi_gian_tao).toLocaleDateString('vi-VN')}</td>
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
