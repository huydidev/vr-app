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
    <div className="w-full pb-8">
      {/* Banner Section - Full Width */}
      <div className="relative w-full h-[120px] md:h-[180px] overflow-hidden shadow-lg group bg-slate-900">
        <img 
          src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=2000" 
          alt="Tin tức nội thất" 
          className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105 opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-transparent flex flex-col justify-center px-6 md:px-16 container mx-auto">
          <span className="text-emerald-400 font-bold tracking-widest uppercase text-xs md:text-sm mb-1 drop-shadow-md">Góc Cảm Hứng</span>
          <h1 className="text-2xl md:text-4xl font-extrabold text-white mb-1 md:mb-2 leading-tight drop-shadow-lg">
            Xu Hướng Nội Thất
          </h1>
          <p className="text-slate-200 max-w-md text-xs md:text-sm font-medium drop-shadow hidden md:block">
            Cập nhật những xu hướng thiết kế mới nhất và các mẹo trang trí không gian sống hoàn hảo.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8 max-w-5xl space-y-8">
        <div className="mb-6 border-b border-slate-100 pb-2">
          <h2 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">Tin tức & Khám phá</h2>
        </div>

      {loading ? (
        <div className="text-center text-slate-500 py-12">Đang tải bài viết...</div>
      ) : posts.length === 0 ? (
        <div className="text-center text-slate-500 py-12">Chưa có bài viết nào.</div>
      ) : (
        <div className="flex flex-col gap-10">
          {posts.map((post) => (
            <Link key={post.id} to={`/blog/${post.id}`} className="group flex flex-col md:flex-row gap-6 lg:gap-10 bg-white overflow-hidden hover:opacity-90 transition-all duration-300">
              <div className="w-full md:w-[350px] lg:w-[450px] aspect-[16/10] bg-slate-100 overflow-hidden relative shrink-0">
                {(() => {
                  let thumbUrl = post.hinh_anh_url;
                  if (thumbUrl && thumbUrl.startsWith('/uploads/')) {
                    thumbUrl = `${API_URL}${thumbUrl}`;
                  } else if (!thumbUrl && post.noi_dung) {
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
                {/* Optional overlay can be removed or kept */}
              </div>
              
              <div className="flex flex-col py-2 md:py-4 flex-1">
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 mb-3 leading-tight">
                  {post.tieu_de}
                </h3>
                <div className="text-slate-400 text-sm font-medium mb-4 uppercase tracking-wider">
                  {post.danh_muc || 'Tin tức'}
                </div>
                <p className="text-slate-600 line-clamp-3 md:line-clamp-4 text-sm md:text-base leading-relaxed mb-4">
                  {post.noi_dung ? post.noi_dung.replace(/<[^>]+>/g, '') : 'Đang cập nhật nội dung...'}
                </p>
                <div className="mt-auto flex items-center text-xs font-medium text-slate-400">
                  <svg className="w-4 h-4 mr-1 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  {new Date(post.thoi_gian_tao).toLocaleDateString('vi-VN')}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
