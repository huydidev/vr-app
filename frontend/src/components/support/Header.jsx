import { useState } from "react";
import { Link } from "react-router-dom";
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

const CLIENT_NAVIGATION = [
  {
    title: "Danh mục nội thất",
    type: "mega-menu",
    banner: {
      title: "Xu hướng 2026",
      desc: "Nội thất gỗ tối giản",
    },
    items: [
      {
        name: "Phòng khách",
        desc: "Sofa da, bàn trà, kệ tivi",
        to: "/category/phong-khach",
      },
      {
        name: "Phòng ngủ",
        desc: "Giường ngủ, tủ quần áo",
        to: "/category/phong-ngu",
      },
    ],
  },
  {
    title: "Thương hiệu đối tác",
    type: "mega-menu",
    banner: {
      title: "Premium Brands",
      desc: "Sự kết hợp đỉnh cao",
    },
    items: [
      {
        name: "Brembo Luxury",
        desc: "Nội thất cơ khí cao cấp",
        to: "/brand/brembo",
      },
      {
        name: "BBS Woodcraft",
        desc: "Dòng sản phẩm gỗ giới hạn",
        to: "/brand/bbs",
      },
    ],
  },
];

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const customTriggerStyle = cn(
    "hover:!bg-transparent focus:!bg-transparent focus:!outline-none",
    "hover:text-amber-800 transition-colors cursor-pointer select-none",
  );

  return (
    <>
      <header className="h-16 border-b border-slate-100 bg-white/90 backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between">
        <Link
          to="/"
          className="font-bold text-xl text-amber-950 tracking-tight"
        >
          Logo
        </Link>

        <div className="hidden md:block">
          <NavigationMenu>
            <NavigationMenuList className="space-x-2">
              <NavigationMenuItem>
                <Link to="/products">
                  <NavigationMenuLink
                    asChild
                    className={cn(
                      navigationMenuTriggerStyle(),
                      customTriggerStyle,
                    )}
                  >
                    Trang chu
                  </NavigationMenuLink>
                </Link>
              </NavigationMenuItem>

              {CLIENT_NAVIGATION.map((menu, idx) => (
                <NavigationMenuItem key={idx}>
                  <NavigationMenuTrigger className={customTriggerStyle}>
                    {menu.title}
                  </NavigationMenuTrigger>

                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-white border border-slate-100 rounded-lg shadow-xl">
                      <li className="row-span-3">
                        <div className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-amber-800 to-amber-950 p-6">
                          <div className="mb-2 mt-4 text-lg font-medium text-white">
                            {menu.banner.title}
                          </div>
                          <p className="text-sm leading-tight text-amber-200/80">
                            {menu.banner.desc}
                          </p>
                        </div>
                      </li>

                      {menu.items.map((subItem, subIdx) => (
                        <li key={subIdx}>
                          <Link
                            to={subItem.to}
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-slate-50 group"
                          >
                            <div className="text-sm font-medium leading-none text-slate-900 group-hover:text-amber-900 transition-colors">
                              {subItem.name}
                            </div>
                            <p className="line-clamp-2 text-xs leading-snug text-slate-500 mt-1">
                              {subItem.desc}
                            </p>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-600">
          <span>Gio hang (0)</span>
        </div>

        <button
          className="block md:hidden p-2 text-slate-700 text-lg focus:outline-none"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? "✕" : "☰"}
        </button>
      </header>

      {isMobileMenuOpen && (
        <nav className="md:hidden bg-white border-b border-slate-100 p-4 space-y-3 flex flex-col text-sm font-medium animate-in fade-in duration-200">
          <Link
            to="/products"
            className="p-2 hover:bg-slate-50 rounded"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Trang chu
          </Link>
          {CLIENT_NAVIGATION.map((menu, idx) => (
            <div
              key={idx}
              className="space-y-1.5 p-2 border-l-2 border-amber-800/30 pl-4"
            >
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {menu.title}
              </div>
              {menu.items.map((subItem, subIdx) => (
                <Link
                  key={subIdx}
                  to={subItem.to}
                  className="block text-sm text-slate-700 hover:text-amber-900 py-1"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {subItem.name}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      )}
    </>
  );
}
