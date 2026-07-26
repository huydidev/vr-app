import { btn, text } from "@/theme";

export default function ARViewer({ iosModelUrl, product }) {
  // Tạo URL cho Banner. URL này phải là tuyệt đối (đầy đủ protocol và domain)
  // window.location.origin sẽ lấy domain hiện tại (VD: http://localhost:5173)
  const bannerUrl = encodeURIComponent(`${window.location.origin}/ar-banner/${product?.id}`);
  
  // Gắn tham số #custom vào file usdz
  const quickLookUrl = `${iosModelUrl}#custom=${bannerUrl}&customHeight=small`;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-4">
      <p className={text.caption}>Mở trên Safari iPhone để thử AR</p>
      <a href={quickLookUrl} rel="ar" className={btn.primary}>
        Đặt vào phòng (AR)
      </a>
    </div>
  );
}
