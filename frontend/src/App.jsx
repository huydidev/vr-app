import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import ClientLayout from "./layouts/ClientLayout";
import Home from "./pages/client/Home";
import ProductList from "./pages/client/ProductList";
import ProductDetail from "./pages/client/ProductDetail";
import Cart from "./pages/client/Cart";
import ProductManage from "./pages/admin/ProductManage";
import ProductForm from "./pages/admin/ProductForm";
import ProductTypeManage from "./pages/admin/ProductTypeManage.jsx";
import OrderManage from "./pages/admin/OrderManage";
import WarrantyManage from "./pages/admin/WarrantyManage";
import AdminChat from "./pages/admin/AdminChat.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CustomerManage from "./pages/admin/CustomerManage";
import PromotionManage from "./pages/admin/PromotionManage";
import CMSManage from "./pages/admin/CMSManage";
import PaymentManage from "./pages/admin/PaymentManage";
import ReportManage from "./pages/admin/ReportManage";
import SettingsManage from "./pages/admin/SettingsManage";
import ImportManage from "./pages/admin/ImportManage";

import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import Checkout from "./pages/client/Checkout.jsx";
import OrderHistory from "./pages/client/OrderHistory.jsx";
import Profile from "./pages/client/Profile.jsx";
import Blog from "./pages/client/Blog.jsx";
import BlogDetail from "./pages/client/BlogDetail.jsx";
import StaticPage from "./pages/client/StaticPage.jsx";
import ArBanner from "./pages/client/ArBanner.jsx";
import Promotions from "./pages/client/Promotions.jsx";
import PromotionDetail from "./pages/client/PromotionDetail.jsx";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes (Không yêu cầu đăng nhập) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Banner AR chuyên biệt (Không có Header/Footer) */}
          <Route path="/ar-banner/:id" element={<ArBanner />} />

          {/* User Routes (Layout của khách hàng) */}
          <Route path="/" element={<ClientLayout />}>
            <Route index element={<Home />} />
            <Route path="san-pham" element={<ProductList />} />
            <Route path="san-pham/:id" element={<ProductDetail />} />
            <Route path="khuyen-mai" element={<Promotions />} />
            <Route path="khuyen-mai/:id" element={<PromotionDetail />} />
            <Route path="tin-tuc" element={<Blog />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="my-orders" element={<OrderHistory />} />
            <Route path="profile" element={<Profile />} />
            <Route path="blog" element={<Blog />} />
            <Route path="blog/:id" element={<BlogDetail />} />
            
            {/* Các trang tĩnh từ Footer */}
            <Route path="about" element={<StaticPage />} />
            <Route path="stores" element={<StaticPage />} />
            <Route path="careers" element={<StaticPage />} />
            <Route path="faq" element={<StaticPage />} />
            <Route path="contact" element={<StaticPage />} />
            <Route path="policy/:slug" element={<StaticPage />} />
            <Route path="guide/:slug" element={<StaticPage />} />
          </Route>

          {/* Admin Routes (Bảo vệ bằng Role) */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              {/* Thêm các trang con của admin ở đây */}
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<ProductManage />} />
              <Route path="product-types" element={<ProductTypeManage />} />
              <Route path="products/new" element={<ProductForm />} />
              <Route path="products/edit/:id" element={<ProductForm />} />
              <Route path="orders" element={<OrderManage />} />
              <Route path="imports" element={<ImportManage />} />
              <Route path="warranties" element={<WarrantyManage />} />
              <Route path="chat" element={<AdminChat />} />
              <Route path="customers" element={<CustomerManage />} />
              <Route path="promotions" element={<PromotionManage />} />
              <Route path="cms" element={<CMSManage />} />
              <Route path="payments" element={<PaymentManage />} />
              <Route path="reports" element={<ReportManage />} />
              <Route path="settings" element={<SettingsManage />} />
            </Route>
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
