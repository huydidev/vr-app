import { Outlet, NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
export default function AdminLayout() {
  const linkStyle = ({ isActive }) =>
    cn(
      "flex items-center gap-3 p-2 rounded-md text-sm font-medium transition-colors w-full",
      isActive
        ? "bg-slate-950 text-white shadow-sm"
        : "text-slate-700 hover:bg-slate-100",
    );

  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-100 text-left">
        {/* sidebar ở đây nè */}
        <Sidebar
          variant="sidebar"
          collapsible="icon"
          className="!bg-white !border-slate-200/60"
        >
          <div className="p-6 font-bold text-lg border-b border-slate-100 text-slate-800 !bg-white">
            Admin
          </div>
          <SidebarContent className="!bg-white">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="p-2 space-y-1">
                  <SidebarMenuItem>
                    <NavLink className={linkStyle}>Tong quan</NavLink>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <NavLink className={linkStyle}>San pham</NavLink>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <NavLink className={linkStyle}>Don hang</NavLink>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        {/* ben phai cua ban ne */}
        <div className="flex flex-col flex-1 h-full overflow-hidden">
          <header className="h-16 bg-white border-6 border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="sm:hidden p-2 bg-slate-50 border rounded-md">
                <div>Trang chu</div>
              </SidebarTrigger>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
              Avatar
            </div>
          </header>
          {/* Phan ruot trang */}
          <main className="flex-1 p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
