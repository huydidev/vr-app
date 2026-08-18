import { useState } from "react";
import { API_URL } from "../../config";
import { Link, useNavigate, useLocation } from "react-router-dom";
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
import { useAuth } from "@/hooks/useAuth";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [topBanner, setTopBanner] = useState("Miễn phí vận chuyển toàn quốc cho tất cả đơn hàng");
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, token, logout } = useAuth();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/products`);
        if (res.ok) {
          const data = await res.json();
          // Lấy danh mục và dòng sản phẩm
          const catMap = {};
          data.forEach(p => {
             if (p.danh_muc) {
                if (!catMap[p.danh_muc]) catMap[p.danh_muc] = new Set();
                if (p.loai_san_pham) catMap[p.danh_muc].add(p.loai_san_pham);
             }
          });
          const cats = Object.keys(catMap).map(name => ({
             name,
             lines: Array.from(catMap[name])
          }));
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

  useEffect(() => {
    if (token) {
      const fetchCart = async () => {
        try {
          const res = await fetch(`${API_URL}/api/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res.ok) {
            const data = await res.json();
            const count = data?.items?.reduce((sum, item) => sum + item.so_luong, 0) || 0;
            setCartCount(count);
          }
        } catch (e) {
          console.error(e);
        }
      };
      fetchCart();
    } else {
      setCartCount(0);
    }
  }, [token]);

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

      <header className="bg-[#1e3a8a] py-4 sticky top-0 z-50 shadow-md transition-colors duration-300">
        <div className="w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link
            to="/"
            className="font-bold text-2xl text-white tracking-tight flex items-center gap-2 flex-none"
          >
            <div className="w-8 h-8 bg-white rounded flex items-center justify-center text-[#1e3a8a] font-black text-lg">
              V
            </div>
            VR-Store
          </Link>

          {/* Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center gap-6">
            
            {/* Danh mục (Multi-level Dropdown) */}
            <div className="relative group/main py-2">
              <Link to="/san-pham" className="text-[15px] font-medium text-white hover:text-white/80 transition-colors flex items-center gap-1">
                Danh mục
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </Link>
              
              {/* Cấp 1: Danh mục */}
              <div className="absolute top-full left-0 w-52 pt-1 opacity-0 invisible group-hover/main:opacity-100 group-hover/main:visible transition-all duration-200 z-50">
                <div className="bg-white rounded shadow-lg border border-gray-100 py-1.5">
                  {categories.map((cat, idx) => (
                    <div key={idx} className="relative group/sub">
                      <Link 
                        to={`/san-pham?category=${encodeURIComponent(cat.name)}`}
                        className="w-full flex items-center justify-between px-4 py-2 text-[14px] text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors font-medium"
                      >
                        {cat.name}
                        {cat.lines.length > 0 && (
                          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        )}
                      </Link>
                      
                      {/* Cấp 2: Dòng sản phẩm (Flyout) */}
                      {cat.lines.length > 0 && (
                        <div className="absolute top-0 left-full pl-0 opacity-0 invisible group-hover/sub:opacity-100 group-hover/sub:visible transition-all duration-200">
                          <div className="bg-white rounded shadow-lg border border-gray-100 py-1.5 w-48 ml-1">
                            {cat.lines.map((line, lIdx) => (
                              <Link 
                                key={lIdx} 
                                to={`/san-pham?category=${encodeURIComponent(cat.name)}&loaiSP=${encodeURIComponent(line)}`} 
                                className="block px-4 py-2 text-[14px] text-slate-600 hover:bg-slate-50 hover:text-blue-700 transition-colors"
                              >
                                {line}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <Link to="/san-pham" className={`text-[15px] transition-colors py-1.5 px-3 rounded ${location.pathname.startsWith('/san-pham') ? 'font-bold bg-white text-[#1e3a8a]' : 'font-medium text-white hover:bg-white/20'}`}>Sản phẩm</Link>
            <Link to="/khuyen-mai" className={`text-[15px] transition-colors py-1.5 px-3 rounded ${location.pathname.startsWith('/khuyen-mai') ? 'font-bold bg-white text-[#1e3a8a]' : 'font-medium text-white hover:bg-white/20'}`}>Khuyến mãi</Link>
            <Link to="/blog" className={`text-[15px] transition-colors py-1.5 px-3 rounded ${location.pathname.startsWith('/blog') ? 'font-bold bg-white text-[#1e3a8a]' : 'font-medium text-white hover:bg-white/20'}`}>Tin tức</Link>
          </div>

          {/* Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-sm ml-auto">
            <form onSubmit={handleSearch} className="w-full relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-4 py-2 border border-white/20 rounded bg-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-colors text-white placeholder:text-white/70"
                placeholder="Tìm kiếm sản phẩm..."
              />
            </form>
          </div>

          {/* Actions (Account, Cart) */}
          <div className="flex items-center gap-4 flex-none ml-2">
            <div className="relative group hidden md:block">
              {user ? (
                <>
                  <Link to="/profile" className="flex items-center gap-2 text-white hover:text-white/80 transition-colors py-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    <span className="text-sm font-medium max-w-[120px] truncate">{user.ho_ten || user.username}</span>
                  </Link>
                  <div className="absolute right-0 top-full pt-1 w-48 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                    <div className="bg-white rounded-md shadow-lg border border-gray-100 py-2">
                      <Link to="/profile" state={{ tab: 'info' }} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-800">Tài khoản của tôi</Link>
                      <Link to="/profile" state={{ tab: 'orders' }} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-800">Lịch sử đơn hàng</Link>
                      <button
                        onClick={() => { logout(); navigate('/login'); }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                      >
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <Link to="/login" className="flex items-center gap-2 text-white hover:text-white/80 transition-colors py-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  <span className="text-sm font-medium">Tài khoản</span>
                </Link>
              )}
            </div>
            {/* Mobile Search Toggle */}
            <button
              className="lg:hidden p-2 -mr-1 text-white hover:bg-white/10 rounded-full transition-colors"
              onClick={() => {
                setIsMobileSearchOpen(!isMobileSearchOpen);
                if (isMobileMenuOpen) setIsMobileMenuOpen(false);
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
            
            <Link to="/cart" className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 bg-white hover:bg-gray-100 text-[#1e3a8a] rounded-full transition-colors shadow-sm">
              <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[20px] h-5 px-1 text-[11px] font-bold text-white bg-red-500 rounded-full shadow-sm border border-white">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile menu trigger */}
            <button
              className="block lg:hidden p-2 -mr-2 text-white hover:bg-white/10 rounded-full transition-colors"
              onClick={() => {
                setIsMobileMenuOpen(!isMobileMenuOpen);
                if (isMobileSearchOpen) setIsMobileSearchOpen(false);
              }}
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>

      {isMobileSearchOpen && (
        <div className="lg:hidden bg-[#1e3a8a] border-t border-white/10 p-4 absolute top-full left-0 w-full z-40 shadow-md animate-in fade-in slide-in-from-top-2">
          <form onSubmit={(e) => {
            handleSearch(e);
            setIsMobileSearchOpen(false);
          }} className="w-full relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-4 pr-10 py-2.5 border border-white/20 rounded bg-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white focus:border-white transition-colors text-white placeholder:text-white/70"
              placeholder="Tìm kiếm sản phẩm..."
              autoFocus
            />
            <button type="submit" className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/70 hover:text-white">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </button>
          </form>
        </div>
      )}
      {isMobileMenuOpen && (
        <nav className="lg:hidden bg-white border-t border-gray-100 p-4 space-y-4 absolute top-full left-0 w-full z-40 shadow-md">

          {categories.length > 0 && (
            <details className="group p-3 bg-slate-50 rounded border border-gray-100">
              <summary className="flex items-center justify-between cursor-pointer list-none select-none">
                <span className="text-xs font-bold text-slate-900 uppercase">Danh mục</span>
                <svg className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="mt-3 space-y-1">
                {categories.map((cat, idx) => (
                  <div key={idx}>
                    {cat.lines.length > 0 ? (
                      <details className="group/sub">
                        <summary className="flex items-center justify-between cursor-pointer list-none py-1.5 pl-2 select-none">
                          <Link
                            to={`/san-pham?category=${encodeURIComponent(cat.name)}`}
                            className="text-sm font-medium text-slate-700 hover:text-blue-600"
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            {cat.name}
                          </Link>
                          <div className="p-1">
                            <svg className="w-4 h-4 text-slate-400 group-open/sub:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                          </div>
                        </summary>
                        <div className="pl-6 pb-2 space-y-1 border-l-2 border-gray-100 ml-4 mt-1">
                          {cat.lines.map((line, lIdx) => (
                            <Link
                              key={lIdx}
                              to={`/san-pham?category=${encodeURIComponent(cat.name)}&loaiSP=${encodeURIComponent(line)}`}
                              className="block text-[13px] text-slate-500 hover:text-blue-600 py-1.5"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {line}
                            </Link>
                          ))}
                        </div>
                      </details>
                    ) : (
                      <Link
                        to={`/san-pham?category=${encodeURIComponent(cat.name)}`}
                        className="block text-sm font-medium text-slate-700 hover:text-blue-600 py-1.5 pl-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {cat.name}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </details>
          )}

          <Link
            to="/san-pham"
            className={`block p-3 rounded ${location.pathname.startsWith('/san-pham') ? 'font-bold bg-blue-50 text-[#1e3a8a]' : 'font-medium text-slate-900 hover:bg-slate-50'}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Sản phẩm
          </Link>
          
          <Link
            to="/khuyen-mai"
            className={`block p-3 rounded ${location.pathname.startsWith('/khuyen-mai') ? 'font-bold bg-blue-50 text-[#1e3a8a]' : 'font-medium text-slate-900 hover:bg-slate-50'}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Khuyến mãi
          </Link>
          
          <Link
            to="/blog"
            className={`block p-3 rounded ${location.pathname.startsWith('/blog') ? 'font-bold bg-blue-50 text-[#1e3a8a]' : 'font-medium text-slate-900 hover:bg-slate-50'}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Tin tức
          </Link>
          
          {user ? (
            <details className="group p-3 bg-slate-50 rounded border border-gray-100">
              <summary className="flex items-center justify-between cursor-pointer list-none select-none">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-800" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  <span className="text-sm font-bold text-slate-900">Tài khoản của tôi</span>
                </div>
                <svg className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </summary>
              <div className="mt-3 pl-7 space-y-3">
                <Link to="/profile" state={{ tab: 'info' }} className="block text-sm text-slate-700 hover:text-blue-600" onClick={() => setIsMobileMenuOpen(false)}>Hồ sơ</Link>
                <Link to="/profile" state={{ tab: 'addresses' }} className="block text-sm text-slate-700 hover:text-blue-600" onClick={() => setIsMobileMenuOpen(false)}>Địa chỉ</Link>
                <Link to="/profile" state={{ tab: 'edit' }} className="block text-sm text-slate-700 hover:text-blue-600" onClick={() => setIsMobileMenuOpen(false)}>Đổi mật khẩu</Link>
                <Link to="/profile" state={{ tab: 'orders' }} className="block text-sm text-slate-700 hover:text-blue-600" onClick={() => setIsMobileMenuOpen(false)}>Lịch sử đơn hàng</Link>
                <button 
                  onClick={() => { setIsMobileMenuOpen(false); logout(); navigate('/login'); }} 
                  className="block w-full text-left text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Đăng xuất
                </button>
              </div>
            </details>
          ) : (
            <Link to="/login" className="block p-3 font-medium text-slate-900 bg-slate-50 hover:bg-slate-100 rounded border border-gray-100" onClick={() => setIsMobileMenuOpen(false)}>
              Đăng nhập / Đăng ký
            </Link>
          )}

          <div className="pt-2">
            <Link to="/cart" className="block p-3 text-center text-sm font-medium text-white bg-[#1e3a8a] hover:bg-blue-800 rounded transition-colors shadow-sm" onClick={() => setIsMobileMenuOpen(false)}>
              Giỏ hàng {cartCount > 0 && `(${cartCount})`}
            </Link>
          </div>
        </nav>
      )}
      </header>
    </>
  );
}
