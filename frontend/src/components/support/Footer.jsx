import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { FOOTER_DATA } from "@/data/Footer";

export default function Footer() {
  const footerGridClass = cn(
    "grid gap-8 py-12 border-b border-slate-100",
    "grid-cols md: grid-cols-2 lg:grid-cols-4",
  );
  return (
    <footer className="border-t border-slate-100 bg-slate-50 text-slate-600 text-sm">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* chia cot lon */}
        <div className={footerGridClass}>
          {FOOTER_DATA.map((section, idx) => (
            <div key={idx} className="space-y-4">
              {/* tieu de */}
              <h4 className="font-bold text-slate-900 tracking-wider text-xs uppercase">
                {section.title}
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-500">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link className="hover:text-amber-900 hover:underline transition-colors block py-0.5">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* chổ này danh cho bản quyền và sô sồ mê đi a */}
        <div className="py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>@ thuoc ve ....</div>
          <div className="flex gap-4">
            <span className="hover:text-slate-600 cursor-pointer">
              facebook
            </span>
            <span className="hover:text-slate-600 cursor-pointer">
              instagram
            </span>
            <span className="hover:text-slate-600 cursor-pointer">ytb</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
