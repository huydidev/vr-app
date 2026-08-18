import { useState } from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import Footer from "@/components/support/Footer";
import Header from "@/components/support/Header";
import ChatBox from "@/components/client/ChatBox";

export default function ClientLayout() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const token = localStorage.getItem("token");

  const contentContainerClass = cn(
    "flex-1 w-full max-w-7xl mx-auto py-6 px-4",
    "md:px-6 lg:px-8",
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-left text-slate-800 relative">
      <Header />

      <main className={contentContainerClass}>
        <Outlet />
      </main>
      <Footer />

      {/* Floating Chat Button cho Khách hàng đã đăng nhập */}
      {token && (
        <div className="fixed bottom-20 right-6 z-50 flex flex-col items-end">
          {isChatOpen ? (
            <div className="w-80 sm:w-96 shadow-2xl rounded-2xl overflow-hidden border border-slate-200 animate-fade-in bg-white mb-3">
              <ChatBox compact={true} onClose={() => setIsChatOpen(false)} />
            </div>
          ) : null}

          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            title="Hỗ trợ Khách hàng & Bảo hành"
            className="w-14 h-14 bg-[#1e3a8a] hover:bg-[#2546a1] text-white rounded-full shadow-xl hover:scale-110 transition-all flex items-center justify-center cursor-pointer border-2 border-white/40"
          >
            {isChatOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
