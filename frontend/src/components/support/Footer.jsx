import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { FOOTER_DATA } from "@/data/Footer";
export default function Footer() {
  const footerGridClass = cn(
    "grid gap-8 py-12 border-b border-[#3b5ebb]/40",
    "grid-cols md:grid-cols-2 lg:grid-cols-4",
  );
  return (
    <footer className="bg-[#1e3a8a] text-blue-200 text-sm shadow-inner">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* chia cot lon */}
        <div className={footerGridClass}>
          {FOOTER_DATA.map((section, idx) => (
            <div key={idx} className="space-y-4">
              {/* tieu de */}
              <h4 className="font-bold text-white tracking-wider text-xs uppercase mb-4 drop-shadow-sm">
                {section.title}
              </h4>
              <ul className="space-y-3 text-sm text-blue-100/80">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link to={link.path || "#"} className="hover:text-white hover:underline transition-colors block">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* chổ này danh cho bản quyền và sô sồ mê đi a */}
        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-blue-300/80">
          <div>&copy; 2026 Bản quyền thuộc về VR-Store. All rights reserved.</div>
          <div className="flex gap-6">
            {/* <a href="#" className="hover:text-white transition-colors uppercase font-medium tracking-wider">
              Facebook
            </a>
            <a href="#" className="hover:text-white transition-colors uppercase font-medium tracking-wider">
              Instagram
            </a>
            <a href="#" className="hover:text-white transition-colors uppercase font-medium tracking-wider">
              Youtube
            </a> */}
            <div>Công ty thành viên trực thuộc tập đoàn Huy Hoàng</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
