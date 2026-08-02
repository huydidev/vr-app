import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../config";

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/api/posts`);
        if (res.ok) {
          const data = await res.json();
          setPosts(data);
        }
      } catch (err) {
        console.error("Lỗi tải bài viết:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="container mx-auto px-4 pt-4 pb-8 max-w-3xl space-y-8">
      <div className="mb-8 border-b border-slate-100 pb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Tin tức & Khám phá</h1>
      </div>

      {loading ? (
        <div className="text-center text-slate-500 py-12">Đang tải bài viết...</div>
      ) : posts.length === 0 ? (
        <div className="text-center text-slate-500 py-12">Chưa có bài viết nào.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          {posts.map((post) => (
            <Link key={post.id} to={`/blog/${post.id}`} className="group flex flex-col bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 hover:border-blue-200 transition-all duration-300">
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                {(() => {
                  let thumbUrl = post.hinh_anh_url;
                  if (!thumbUrl && post.noi_dung) {
                    const match = post.noi_dung.match(/<img[^>]+src="([^">]+)"/);
                    if (match) {
                      thumbUrl = match[1];
                      if (thumbUrl.startsWith('/uploads/')) {
                        thumbUrl = `${API_URL}${thumbUrl}`;
                      }
                    }
                  }
                  
                  return thumbUrl ? (
                    <img src={thumbUrl} alt={post.tieu_de} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                  );
                })()}
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3 py-1 bg-white/95 backdrop-blur-sm text-blue-700 text-xs font-bold rounded-full shadow-sm uppercase tracking-wider">
                    {post.danh_muc || 'Tin tức'}
                  </span>
                </div>
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {new Date(post.thoi_gian_tao).toLocaleDateString('vi-VN')}
                  </div>
                  <div className="flex items-center text-sm font-bold text-blue-600 group-hover:text-blue-800 transition-colors">
                    Xem chi tiết
                    <svg className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 mb-3 leading-tight">
                  {post.tieu_de}
                </h3>
                <p className="text-slate-600 line-clamp-3 text-sm leading-relaxed mb-1 flex-1">
                  {post.noi_dung ? post.noi_dung.replace(/<[^>]+>/g, '') : 'Đang cập nhật nội dung...'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
