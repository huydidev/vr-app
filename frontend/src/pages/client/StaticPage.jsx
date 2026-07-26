import { useEffect } from "react";
import { useParams, Navigate, useLocation } from "react-router-dom";
import { STATIC_PAGES } from "@/data/StaticPages";

export default function StaticPage() {
  const { slug } = useParams();
  const location = useLocation();
  
  // Extract key based on path structure
  // e.g. /about -> about, /policy/warranty -> policy-warranty
  const pathParts = location.pathname.split('/').filter(Boolean);
  const pageKey = pathParts.join('-');

  const pageData = STATIC_PAGES[pageKey];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pageKey]);

  if (!pageData) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 md:py-20 min-h-[60vh]">
      <div className="mb-12 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
          {pageData.title}
        </h1>
        {pageData.subtitle && (
          <p className="text-lg text-slate-500 font-medium">{pageData.subtitle}</p>
        )}
      </div>

      <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 space-y-10">
        {pageData.content.map((section, idx) => (
          <div key={idx} className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800 border-b border-slate-100 pb-2">
              {section.heading}
            </h2>
            <div className="text-slate-600 leading-relaxed whitespace-pre-line text-[15px]">
              {section.text}
            </div>
          </div>
        ))}
      </div>
      
      {/* Footer support prompt */}
      <div className="mt-16 text-center p-8 bg-blue-50 rounded-2xl border border-blue-100">
        <p className="text-blue-800 font-medium mb-2">Bạn cần hỗ trợ thêm?</p>
        <p className="text-blue-600/80 text-sm mb-6">Đội ngũ CSKH của chúng tôi luôn sẵn sàng 24/7</p>
        <a href="tel:19001234" className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-full font-bold shadow-md hover:bg-blue-700 hover:shadow-lg transition-all">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          Gọi Hotline 1900 1234
        </a>
      </div>
    </div>
  );
}
