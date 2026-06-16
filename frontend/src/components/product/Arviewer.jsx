import { btn, text } from "@/theme";

export default function ARViewer({ iosModelUrl }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 gap-4">
      <p className={text.caption}>Mở trên Safari iPhone để thử AR</p>
      <a href={iosModelUrl} rel="ar" className={btn.primary}>
        Đặt vào phòng (AR)
      </a>
    </div>
  );
}
