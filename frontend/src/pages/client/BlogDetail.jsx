import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { API_URL } from "../../config";

export default function BlogDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`${API_URL}/api/posts/${id}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
        }
      } catch (err) {
        console.error("Lỗi tải chi tiết bài viết:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) return <div className="p-12 text-center text-slate-500">Đang tải nội dung...</div>;
  if (!post) return <div className="p-12 text-center text-slate-500">Không tìm thấy bài viết</div>;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <Link to="/blog" className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700 mb-8 transition-colors">
        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Trở về Tin tức
      </Link>

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
            {post.danh_muc || 'Tin tức'}
          </span>
          <span className="text-slate-400 text-sm font-medium">
            {new Date(post.thoi_gian_tao).toLocaleDateString('vi-VN')}
          </span>
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight">
          {post.tieu_de}
        </h1>

        {post.hinh_anh_url && (
          <div className="rounded-2xl overflow-hidden shadow-sm my-8">
            <img src={post.hinh_anh_url} alt={post.tieu_de} className="w-full object-cover max-h-[500px]" />
          </div>
        )}

        <div className="prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-a:text-blue-600 hover:prose-a:text-blue-700">
          {/* Tạm thời render plain text vì CSDL chưa có HTML editor, nhưng sẽ support sẵn layout */}
          {post.noi_dung ? (
            post.noi_dung.split('\n').map((para, i) => (
              <p key={i} className="text-slate-700 leading-relaxed mb-4">{para}</p>
            ))
          ) : (
            <p className="text-slate-500 italic">Đang cập nhật nội dung chi tiết...</p>
          )}
        </div>
      </div>
    </div>
  );
}
