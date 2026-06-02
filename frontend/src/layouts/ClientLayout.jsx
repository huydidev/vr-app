import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import Footer from "@/components/support/Footer";
import Header from "@/components/support/Header";

export default function ClientLayout() {
  const contentContainerClass = cn(
    "flex-1 w-full max-w-7xl mx-auto py-6 px-4",
    "md:px-6 lg:px-8",
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-left text-slate-800">
      <Header />

      <main className={contentContainerClass}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
