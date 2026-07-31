import { useEffect } from "react";
import { btn, text } from "@/theme";

export default function ARViewer({ iosModelUrl, product, onAddToCart }) {
  // Sử dụng Custom Action Banner của Apple Quick Look để tạo nút "Thêm vào giỏ"
  const encodedTitle = encodeURIComponent(product?.ten || "Sản phẩm");
  const encodedSubtitle = encodeURIComponent(product?.danh_muc || "Danh mục");
  const encodedPrice = encodeURIComponent(product?.gia ? `${product.gia.toLocaleString("vi-VN")} đ` : "");

  // Gắn các tham số callToAction, checkoutTitle, checkoutSubtitle, price vào usdz
  const quickLookUrl = `${iosModelUrl}#callToAction=Thêm%20vào%20giỏ&checkoutTitle=${encodedTitle}&checkoutSubtitle=${encodedSubtitle}&price=${encodedPrice}`;

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data === "_apple_ar_quicklook_button_tapped") {
        if (onAddToCart) {
          onAddToCart();
        }
      }
    };

    const linkElement = document.getElementById("ar-link");
    if (linkElement) {
      linkElement.addEventListener("message", handleMessage, false);
    }

    return () => {
      if (linkElement) {
        linkElement.removeEventListener("message", handleMessage, false);
      }
    };
  }, [onAddToCart]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-4 p-4 text-center">
      <a id="ar-link" href={quickLookUrl} rel="ar" className="relative group block w-full max-w-xs mx-auto rounded-3xl overflow-hidden shadow-lg border-4 border-white hover:shadow-xl transition-all">
        {/* Apple BẮT BUỘC phải có thẻ img bên trong thẻ a rel="ar" để kích hoạt Banner */}
        <img 
          src={product?.hinh_anh_url || "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"} 
          alt={product?.ten} 
          className="w-full aspect-[4/3] object-cover"
        />
        <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center group-hover:bg-slate-900/50 transition-colors">
          <div className="flex flex-col items-center gap-2">
            <div className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            </div>
            <span className="text-white font-bold tracking-wide drop-shadow-md">BẤM ĐỂ XEM AR</span>
          </div>
        </div>
      </a>
    </div>
  );
}
