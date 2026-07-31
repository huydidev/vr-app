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
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-8">
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">Tin tức & Khám phá</h1>
        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
          Cập nhật những xu hướng mới nhất về nội thất, công nghệ AR và các chương trình ưu đãi độc quyền.
        </p>
      </div>

      {loading ? (
        <div className="text-center text-slate-500 py-12">Đang tải bài viết...</div>
      ) : posts.length === 0 ? (
        <div className="text-center text-slate-500 py-12">Chưa có bài viết nào.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link key={post.id} to={`/blog/${post.id}`} className="group block bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-xl hover:border-amber-200 transition-all duration-300">
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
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
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur text-blue-700 text-xs font-bold rounded-full shadow-sm">
                    {post.danh_muc || 'Tin tức'}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <p className="text-xs font-medium text-slate-400 mb-2">
                  {new Date(post.thoi_gian_tao).toLocaleDateString('vi-VN')}
                </p>
                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-3">
                  {post.tieu_de}
                </h3>
                <p className="text-slate-500 line-clamp-3 text-sm">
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
