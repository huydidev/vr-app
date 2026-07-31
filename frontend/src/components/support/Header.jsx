import { useState } from "react";
import { API_URL } from "../../config";
import { Link, useNavigate } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

import { useEffect } from "react";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [topBanner, setTopBanner] = useState("Miễn phí vận chuyển toàn quốc cho đơn hàng từ 5.000.000đ");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        if (res.ok) {
          const data = await res.json();
          const cats = [...new Set(data.map((p) => p.danh_muc))];
          setCategories(cats);
        }
      } catch (error) {
        console.error("Lỗi khi tải danh mục:", error);
      }
    };
    
    const fetchSettings = async () => {
      try {
        const res = await fetch(`${API_URL}/api/settings`);
        if (res.ok) {
          const data = await res.json();
          if (data.top_banner_text) {
            setTopBanner(data.top_banner_text);
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải settings:", error);
      }
    };

    fetchCategories();
    fetchSettings();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/san-pham?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const customTriggerStyle = cn(
    "hover:!bg-slate-50 focus:!bg-transparent focus:!outline-none",
    "text-slate-700 hover:text-blue-700 transition-colors font-medium cursor-pointer select-none rounded-md px-4 py-2",
  );

  return (
    <>
      {/* Top bar */}
      {topBanner && (
        <div className="bg-[#1e3a8a] text-white text-xs font-medium py-2 text-center tracking-wide">
          {topBanner}
        </div>
      )}

      <header className="bg-white border-b border-gray-100 py-4 sticky top-0 z-50 shadow-sm">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link
            to="/"
            className="font-bold text-2xl text-slate-900 tracking-tight flex items-center gap-2 flex-none"
          >
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-black text-lg">
              V
            </div>
            VR-Store
          </Link>

          {/* Navigation Links (Desktop) */}
          <div className="hidden lg:block flex-none">
            <NavigationMenu>
              <NavigationMenuList className="space-x-1">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={cn(navigationMenuTriggerStyle(), "bg-transparent text-sm font-medium text-slate-700 hover:text-slate-900 px-3")}>
                    <Link to="/">Trang chủ</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
                
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={cn(navigationMenuTriggerStyle(), "bg-transparent text-sm font-medium text-slate-700 hover:text-slate-900 px-3")}>
                    <Link to="/blog">Tin tức</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={cn(navigationMenuTriggerStyle(), "bg-transparent text-sm font-bold text-red-600 hover:text-red-700 px-3 bg-red-50 hover:bg-red-100 rounded-md transition-colors")}>
                    <Link to="/khuyen-mai">Khuyến mãi 🔥</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                {/* Danh mục (Mega menu từ CSDL) */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger className="bg-transparent text-sm font-medium text-slate-700 hover:text-slate-900 px-3">
                    Danh mục
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-white border border-gray-200 rounded shadow-lg">
                      <li className="row-span-3">
                        <div className="flex h-full w-full select-none flex-col justify-end rounded bg-slate-50 p-6 relative">
                          <div className="relative z-10">
                            <div className="mb-2 text-lg font-bold text-slate-900">
                              Khám phá
                            </div>
                            <p className="text-sm font-medium leading-relaxed text-slate-600">
                              Trải nghiệm các danh mục sản phẩm nội thất cao cấp.
                            </p>
                          </div>
                        </div>
                      </li>

                      {categories.map((cat, idx) => (
                        <li key={idx}>
                          <Link
                            to={`/san-pham?category=${encodeURIComponent(cat)}`}
                            className="block select-none space-y-1 rounded p-3 leading-none no-underline outline-none transition-colors hover:bg-slate-50"
                          >
                            <div className="text-sm font-semibold leading-none text-slate-900 mb-1">
                              {cat}
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Sản phẩm */}
                <NavigationMenuItem>
                  <NavigationMenuLink asChild className={cn(navigationMenuTriggerStyle(), "bg-transparent text-sm font-medium text-slate-700 hover:text-slate-900 px-3")}>
                    <Link to="/san-pham">Sản phẩm</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-sm ml-auto">
            <form onSubmit={handleSearch} className="w-full relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-gray-200 rounded bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-colors text-slate-900 placeholder:text-gray-400"
                placeholder="Tìm kiếm sản phẩm..."
              />
            </form>
          </div>

          {/* Actions (Account, Cart) */}
          <div className="flex items-center gap-4 flex-none ml-2">
            <Link to="/profile" className="hidden md:flex items-center gap-2 text-slate-700 hover:text-blue-600 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              <span className="text-sm font-medium">Tài khoản</span>
            </Link>
            
            <Link to="/cart" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-sm transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              <span className="hidden sm:inline-block">Giỏ hàng</span>
            </Link>

            {/* Mobile menu trigger */}
            <button
              className="block lg:hidden p-2 -mr-2 text-slate-700"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <nav className="lg:hidden bg-white border-b border-gray-200 p-4 space-y-4 absolute w-full z-40 shadow-sm">
          <Link
            to="/"
            className="block p-3 font-medium text-slate-900 hover:bg-slate-50 rounded"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Trang chủ
          </Link>
          <Link
            to="/blog"
            className="block p-3 font-medium text-slate-900 hover:bg-slate-50 rounded"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Tin tức
          </Link>
          {CLIENT_NAVIGATION.map((menu, idx) => (
            <div
              key={idx}
              className="space-y-1 p-3 bg-slate-50 rounded border border-gray-100"
            >
              <div className="text-xs font-bold text-slate-900 uppercase mb-2">
                {menu.title}
              </div>
              {menu.items.map((subItem, subIdx) => (
                <Link
                  key={subIdx}
                  to={subItem.to}
                  className="block text-sm text-slate-600 hover:text-blue-600 py-1.5 pl-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {subItem.name}
                </Link>
              ))}
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link to="/profile" className="p-3 text-center text-sm font-medium text-slate-900 bg-gray-100 rounded" onClick={() => setIsMobileMenuOpen(false)}>
              Tài khoản
            </Link>
            <Link to="/cart" className="p-3 text-center text-sm font-medium text-white bg-blue-600 rounded" onClick={() => setIsMobileMenuOpen(false)}>
              Giỏ hàng
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
